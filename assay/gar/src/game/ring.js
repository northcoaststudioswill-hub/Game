// The fourth ring, remembered. The room is the night before the Stair; the ring outside it is empty at that
// hour. The things on it open the three visits he walked it as Edric Sorrel: four years and a season after
// the furnace, five years after, and six. Each thing gives the next visit it has not yet given.
//
// CANON, verbatim: every line here is the old game's own text (sootborn/src/assay.js, walkRing and
// walkServiceStair; bible v0.72 and v0.73). Nothing is added to Kael's voice. The choices and what the ring
// notices (`s`: canon's `susp`, 0 to 6) are canon too. OURS: which thing on the wall opens which visit, that a
// visit is given one thing at a time, and the two things done with the hands (the count at the pipe; backing
// the wheel a quarter), which canon states in a line and we let the player do.
const N = (t) => [null, t], S = (who, t) => [who, t], K = (t) => ['Kael', t];
export const ERAS = ['', 'Four years and a season after the furnace', 'Five years after the furnace', 'Six years after the furnace'];
export const NOTICED_MAX = 6, NOTICED_START = 2;
// what he finds (canon codex entries, by their canon names)
export const FINDS = { f_line: 'The painted line', f_bellplate: 'The bell plate', f_greens: 'Greens off Freight Three', f_handpipe: 'A worn place on a riser', f_spirebank: "The Spire's own valves" };

// cast: who stands where, relative to where he stops (dx along the ring, dz toward the camera), facing (radians;
// 'kael' turns to him, 'wall' faces the wall, 'ring' looks along it), and how (stand | clerk | kneel | palm | work)
export const RING = {
  // ------------------------------------------------------------ a window
  sky: { visits: [
    { era: 1, lines: [N('The sky. It goes up and does not stop. I counted four hundred lights in it before I understood that they were not lamps, and that nobody trims them.'), N('I did not sleep the first month. I still stand with my back to these when I can.')] },
    { era: 2, lines: [N('I can look at it now for the length of a count. One. Two. At eleven I look away. It is not the sky\'s fault.')] },
    { era: 3, lines: [N('I looked at it for the whole of a count. There is no ceiling. There was never going to be one. I have stopped waiting.')] }] },
  // ------------------------------------------------------------ the bell, and the plate under it
  bellp: { visits: [
    { era: 1, wide: true, front: true, cast: [{ who: 'porter1', dx: -1.5, on: 'line', face: 'ring', pose: 'stand' }, { who: 'porter2', dx: 1.7, on: 'line', face: 'ring-', pose: 'stand' }, { who: 'clerk4', dx: 3.4, dz: 0.5, face: 'ring-', pose: 'clerk' }],
      lines: [N('A gilt plate under the bell. ONE: A CLERK. TWO: A HOUSE. THREE: A MARSHAL. Below that the metal has been left bare. Nobody rings for the High Auditor.'), { find: 'f_bellplate' }, N('Below we had one bell, and it meant get up. Nobody had to be told what to do with their knees.'),
        { fx: 'bell', n: 1 }, { fx: 'kneel', v: 1 },
        N('One bell. Somewhere along the ring a clerk has come out of his door.'),
        N('Both porters go down on the paint where they stand. One knee, head low, as if somebody had cut a string. The clerk walks between them without altering his step.'),
        { choice: [
          { t: 'Keep walking. Eyes front.', s: -1, then: [N('I kept walking. My knees did not want to. They had a lifetime of bells in them and they wanted the floor. I got them past it.')] },
          { t: 'Look at them.', s: 1, then: [N('I looked. The older one had put his hand flat on the floor to get down, and I knew the knuckles. Every valve hand on Tier Six has them.'), N('Somebody across the ring was looking at me looking.')] },
          { t: 'Say it. "Get up."', s: 2, then: [K('Get up.'), N('Neither of them moved. A clerk has no bell that means get up. I had given an order that does not exist, in a voice from six tiers down.'), N('Ilse had warned me about that. She said it was how the last one was caught.')] }] },
        { fx: 'kneel', v: 0 }, N('The bell stopped. They got up and stepped back onto the line, and the ring went on as if nothing had knelt.')] },
    { era: 2, wide: true, front: true, cast: [{ who: 'porter1', dx: -1.5, on: 'line', face: 'ring', pose: 'stand' }, { who: 'porter2', dx: 1.7, on: 'line', face: 'ring-', pose: 'stand' }, { who: 'clerk4', dx: 3.0, dz: 0.5, face: 'wall', pose: 'clerk' }],
      lines: [{ fx: 'bell', n: 2 }, { fx: 'kneel', v: 1 }, { fx: 'bow', v: 1 },
        N('Two bells. A House is on the ring.'),
        N('The porters go down. So do the clerks, this time, from the neck. Every head on the ring drops the width of a hand. I am a clerk. Mine is supposed to drop with them.'),
        { choice: [
          { t: 'Bow from the neck, with the rest.', s: -1, bow: true, then: [N('I bowed. A boy in House colours went by at a stroll. I had put better than him on the grass in the valley. I looked at the floor until his boots were gone.')] },
          { t: 'Stay upright.', s: 2, then: [N('I did not bow. I had won their Assay, and for the length of two bells I thought it had bought me a neck.'), N('It had not. The boy in House colours noticed. Then every clerk on the ring noticed him noticing.')] }] },
        { fx: 'kneel', v: 0 }, { fx: 'bow', v: 0 }, N('They got up. Nobody had looked at anybody. Everybody knew exactly who had done what.')] }],
    again: [N('A gilt plate under the bell. ONE: A CLERK. TWO: A HOUSE. THREE: A MARSHAL. Below that the metal has been left bare. Nobody rings for the High Auditor.')] },
  // ------------------------------------------------------------ a clerk of the fourth ring, and the lamp he talks to
  lampc: { visits: [
    { era: 1, cast: [{ who: 'clerk4', dx: 1.3, dz: 0, face: 'wall', pose: 'clerk' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel. One hears the Count has a new hand. One hears the hand is quick.'),
        N('He says it to the lamp across the ring. He has not turned his head. Nobody up here turns their head. A voice is enough to know a rank by, so a face is a thing one does not spend.'),
        { choice: [
          { t: 'Turn and look at him while he speaks.', s: 1, turn: true, then: [N('I turned to him. It is what you do. Somebody speaks and you give them your face, so that they know the air was not wasted.'), S('A clerk of the fourth ring', '...Is something the matter with one\'s collar, Sorrel?'), N('He wrote nothing down. He did not need to. Up here everybody keeps a column.')] },
          { t: 'Eyes front. Answer the lamp.', s: -1, then: [K('One is told so.'), S('A clerk of the fourth ring', 'Noted.'), N('Two men talking to a lamp. I have known furnace crews say more to each other through a wall.')] }] },
        S('A clerk of the fourth ring', 'Noted, Sorrel.'), N('It is what they say for goodnight. It is also what they say for everything else.')] },
    { era: 2, cast: [{ who: 'clerk4', dx: 1.3, dz: 0, face: 'wall', pose: 'clerk' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel. One hears Tier Four is to be balanced. One hears it will be your pen.'),
        { choice: [
          { t: 'Look at him. "Eleven hundred people."', s: 1, turn: true, then: [K('Eleven hundred people.'), N('I said it to his face. He looked at my mouth as though it had done something in public.'), S('A clerk of the fourth ring', 'Eleven hundred lines, Sorrel. One says lines.')] },
          { t: 'Eyes front. "One has not seen the order."', s: -1, then: [K('One has not seen the order.'), S('A clerk of the fourth ring', 'No. One never has, until it is on the desk.'), N('He sounded almost kind. He has signed them too.')] }] },
        S('A clerk of the fourth ring', 'One says lines, Sorrel.'), N('He says it to the lamp.')] },
    { era: 3, cast: [{ who: 'clerk4', dx: 2.2, dz: 1.2, face: 'wall-', pose: 'clerk' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel.'),
        N('Only the name. For two years he has had something to say to the lamp about me. Tonight he has nothing, and he has crossed to the far side of the ring to say it.'),
        { choice: [
          { t: 'Eyes front. "One bids you good evening."', s: -1, then: [K('One bids you good evening.'), S('A clerk of the fourth ring', '...Noted.'), N('He let his breath go. I had given him nothing to carry.')] },
          { t: 'Look at him. Ask what he has heard.', s: 1, turn: true, then: [K('What has one heard?'), S('A clerk of the fourth ring', 'One hears nothing, Sorrel. One is on the fourth ring.'), N('He was afraid. Not of me. Of standing beside me when it came.')] }] },
        N('He has found something to read on the wall.')] }] },
  // ------------------------------------------------------------ Sable's stall
  stall: { visits: [
    { era: 1, cast: [{ who: 'sable', dx: -0.6, dz: -0.95, face: 'kael', pose: 'stand' }],
      lines: [S('Sable', "Chard, kale, and a thing the kitchens call sorrel. I thought you'd want that one."),
        N('Cold crates off Freight Three, chalked in her hand. The kitchens send down what the third ring leaves. She sells half of it to clerks at a mark-up, and the other half does not appear in anybody\'s book.'), { find: 'f_greens' },
        N('She is the only person on this ring who knows what I am. She has never once looked as though she did.'),
        { choice: [
          { t: '"Ta, Sable."', s: 1, then: [K('Ta, Sable.'), S('Sable', 'Clerk will want it wrapped.'), N('She said it loudly, for the ring, and under it she gave me a look that would have stripped paint. Ta is a Tier Six word. I had said it with a sun on my collar.')] },
          { t: '"One will take the sorrel."', s: -1, then: [K('One will take the sorrel.'), S('Sable', 'Noted, Clerk.'), N('She wrapped it in a page off a dock manifest. Inside, in chalk, a four and a nine. Crates that went down this week, and the tier they went to. I ate the greens and burned the paper.')] }] },
        S('Sable', "That's the lot, Clerk. Unless you're buying the crate.")] },
    { era: 2, cast: [{ who: 'sable', dx: -0.6, dz: -0.95, face: 'kael', pose: 'stand' }],
      lines: [S('Sable', "Thin tonight. Tier Four's crates didn't come up. Don't ask me why. I only read the chalk."),
        N('She was asking me why. I am the Count. If a tier stops sending crates up, it is because somebody on my floor has stopped sending air down.'),
        { choice: [
          { t: '"I\'ll find out."', s: 1, then: [K("I'll find out."), S('Sable', 'Clerk will want the kale, then.'), N('Loudly. I had said I, and not one. Four years of practice, and it fell out of my mouth over a crate of kale.')] },
          { t: '"One will take what there is."', s: -1, then: [K('One will take what there is.'), S('Sable', 'Noted.'), N('She put a stalk of something in with it that I had not paid for. It is the nearest she comes to saying anything.')] }] },
        S('Sable', 'Come back when there are crates, Clerk.')] },
    { era: 3, cast: [{ who: 'sable', dx: -0.6, dz: -0.95, face: 'kael', pose: 'stand' }],
      lines: [S('Sable', "Don't buy tonight. Two men have been reading my slate since first bell, and they aren't hungry."),
        N('She said it without moving her mouth much. Then, for the ring:'),
        S('Sable', 'Nothing fit for a clerk, Clerk. Come back when the crates are in.'),
        { choice: [
          { t: 'Walk on.', s: -1, then: [N('I walked on. It was the only kindness I could do her, and it looked like the opposite of one.')] },
          { t: '"Go down tonight, Sable. Take the stair."', s: 1, then: [K('Go down tonight, Sable. Take the stair.'), S('Sable', 'I know where the stair is.'), N('I had warned her out loud, on the ring. She pulled the shutter the rest of the way and did not look at me again. I do not blame her for the look.')] }] }] }],
    again: [N('The shutter is down. There is chalk on it. I do not stop to read it.')] },
  // ------------------------------------------------------------ a door: Dray, K., and the riser beside it
  dray: { visits: [
    { era: 1, lines: [N('DRAY, K. ENGINEER. EAST MANIFOLD. The slate is new. I do not know the name. There is a thumbprint of grease on the handle that the porters have polished round and not over.'), { find: 'f_handpipe' }, N('The riser runs up the wall beside the door. The paint is worn off it at the height of a hand.')] },
    { era: 2, cast: [{ who: 'kestrel', dx: 1.25, dz: -0.25, face: -1.95, pose: 'palm', eyes: 'kael' }],
      lines: [S('Kestrel Dray', 'Sorrel. Come and put a hand on this. Tell me one is not imagining it.'),
        N('She was standing in the ring with her palm flat on the riser, in front of every door on it. Engineers do not touch pipes. They read the board and send for somebody.'),
        N('And she had turned her head to say it. She looks at people. Somebody must have told her not to. She cannot have seen the use of it.'),
        { choice: [
          { t: 'Take the glove off. Put your hand on the pipe.', s: 1, flag: ['pipe', 1], then: [{ do: 'pipe' }, N('It was running a breath short. Four beats and a catch. Four beats and a catch. Seren could have told you the valve by the catch. I could tell you the tier.'), K('East manifold. A seat is lifting.'), S('Kestrel Dray', '...Yes. That is what one thought. You did not look at the board.'), N('She was not looking at the pipe any more. She was looking at my palm, and I put the glove back on it too slowly.')] },
          { t: '"One reads the board, Engineer."', s: -1, flag: ['pipe', 0], then: [K('One reads the board, Engineer.'), S('Kestrel Dray', 'The board says it is well. The board has said so for a year. Noted, Sorrel.'), N('She kept her hand where it was. Walking away from that pipe was harder than walking past the bell.')] }] },
        S('Kestrel Dray', 'Four beats and a catch. One is not imagining it.')] },
    { era: 3, lines: (f) => [N('DRAY, K. No lamp. She is on the Array board until the manifold is mended, and the manifold is not going to be mended.'),
      N(f.pipe ? 'The paint is worn off the riser beside her door at the height of a hand. There is a second worn place now, a little higher. That one is mine.' : 'The paint is worn off the riser beside her door at the height of a hand. I have never put mine there. I have wanted to every night for a year.')] }] },
  // ------------------------------------------------------------ the painted line, and the porter on it
  line: { visits: [
    { era: 1, cast: [{ who: 'porter1', dx: 1.2, dz: 0.75, face: 'kael', pose: 'stand', eyes: 'floor' }],
      lines: [N('A hand wide, ochre, and repainted every rest day by the people who have to walk it. It runs from the service stair to every lamp and every door, and nowhere else.'), { find: 'f_line' }, N('A porter who steps off it loses a day of air. Clerks are taught not to see it. I see nothing else.'),
        N('He has stepped off his line to let me by. I had not asked. I had not even slowed.'),
        N('He is looking at the floor a pace in front of my boots. That is where the service looks. Below, a man who would not meet your eye was a man about to rob you.'),
        { choice: [
          { t: 'Look him in the face. "Ta."', s: 1, then: [K('Ta.'), S('A porter', '...Clerk.'), N('His eyes came up before he could stop them. Then they went along the ring, to see who had heard me. I had cost him that. I walked on.')] },
          { t: 'Eyes front. Walk through the space he has made.', s: -1, then: [N('I walked through the space he had made as if it had always been there. It is the hardest thing I do in a day. Behind me I heard him step back onto the paint.')] }] },
        N('He is back on the paint, with his eyes where they belong. I have done enough to him for one night.')] },
    { era: 2, cast: [{ who: 'porter2', dx: 1.3, on: 'line', face: 'ring-', pose: 'stand', eyes: 'floor' }],
      lines: [N('He does not step off the line for me. The one who did is gone from this ring. Somebody saw a porter leave the paint for a clerk who had not asked, and wrote it down.'),
        { choice: [
          { t: 'Ask him where the other porter went.', s: 1, then: [K('There was another man on this length.'), S('A porter', "Don't know any other, Clerk."), N('He knew. He said it to the floor, quickly, and his hand closed. A clerk does not notice which porter. I had just told him that I count them.')] },
          { t: 'Walk on. A clerk does not notice which porter.', s: -1, then: [N('I walked on. I looked him up the same night, in the Count. He is breathing. They have moved him to the kitchens, and docked him the day.')] }] },
        N('He keeps to the paint. He has learned it from what happened to the last man. So have I.')] },
    { era: 3, cast: [{ who: 'porter2', dx: 1.3, on: 'line', face: 'ring-', pose: 'kneel' }],
      lines: [N('He went down before I reached him. No bell had rung.'),
        N('They kneel when a bell rings. One for a clerk. Two for a House. For the High Auditor nobody rings anything. People simply know.'),
        N('He was not kneeling to a clerk. Somebody above me had looked at me, and the service had felt it come down the stair like a draught.'),
        { choice: [
          { t: 'Walk past him.', s: -1, then: [N('I walked past him. I did not look down. I have been on that paint, and I know how long a pair of boots takes to go by.')] },
          { t: '"Who told you to kneel?"', s: 1, then: [K('Who told you to kneel?'), S('A porter', 'Nobody, Clerk.'), N('It was true. That was the worst of it.')] }] },
        N('He has not got up. I do not think he will until I am behind a door.')] }],
    again: [N('A hand wide, ochre, and repainted every rest day by the people who have to walk it. It runs from the service stair to every lamp and every door, and nowhere else.')] },
  // ------------------------------------------------------------ a door: Aldane, M.
  aldane: { visits: [
    { era: 1, lines: [N("ALDANE, M. SECOND CLERK. Her lamp is lit under the door. She is checking somebody's columns. I know whose."), N('She has not found a wrong one yet. It is the only thing on this ring I am proud of, and it is done under a dead boy\'s name.')] },
    { era: 3, lines: [N('ALDANE, M. Her lamp is out. It has never been out.')] }] },
  // ------------------------------------------------------------ his own door, from the ring
  mine: { visits: [
    { era: 1, lines: (f, v) => v >= 5 ? [N('SORREL, E. CLERK OF THE COUNT. Somebody has pushed a slip under the door. One word, in a clerk\'s hand. NOTED.'), N('I had been noticed. Up here that is the first of three things. I did not know yet what the other two were.')]
      : v <= 1 ? [N('SORREL, E. CLERK OF THE COUNT. A dead boy\'s name, in gilt.'), N('Nobody looked at me the whole length of the ring. I have never worked so hard to be given nothing.')]
      : [N('SORREL, E. CLERK OF THE COUNT. A dead boy\'s name, in gilt.'), N('I shut it behind me and stood with my back against it, and took my gloves off, and looked at my hands until they were mine again.')] },
    { era: 3, lines: [N('SORREL, E. The door was not quite shut. I had shut it.'), N('Nothing had been taken. On the desk lay my gloves, which I had left in the drawer. Side by side, with the palms up.'), N('She sent for me in the morning.')] }] },
};

// ---------------------------------------------------------------- behind the painted line (canon: walkServiceStair)
export const SERVICE = {
  title: 'THE SERVICE STAIR', sub: 'The Sun Spire. The painted line.',
  open: [N('Behind the kitchens there is a door no clerk uses, and behind the door a line painted across the floor. I had looked at it every morning for a season.'), N('That night I stepped over it.')],
  wheel: { first: [S('A valve hand', "Seat's lifting on this one. Has been since first bell. They've sent for an engineer."),
      N('He had his palm flat on the pipe beside it. He did not know he was doing it. Nobody from Tier Six does.'),
      { choice: [
        { t: '"It\'s not the seat. Back it a quarter, let it settle, then close."', flag: ['valve', 1], then: [K("It's not the seat. Back it a quarter, let it settle, then close."), { do: 'valve' }, N('He did it. The wheel sighed, and came home.'), S('A valve hand', '...Who taught you that, Clerk?'), K('A careful woman.'), S('A valve hand', 'Aye. She would have been.'), N('He did not look at my collar again. He looked at my hands, in their gloves. Then he went back to his work, and after a moment he said it. Very quietly.'), { fx: 'heard' }, S('A valve hand', 'Brennick.')] },
        { t: 'Say nothing. A clerk does not know valves.', flag: ['valve', 0], then: [N('I said nothing. I stood and watched a man fight a wheel I could have closed with two fingers, and I kept my hands behind my back.'), S('A valve hand', "Don't trouble yourself, Clerk. It's only a valve."), N('He waited until I had turned away. Then he said it to the pipe. Very quietly.'), { fx: 'heard' }, S('A valve hand', 'Brennick.')] }] }],
    again: [S('A valve hand', "Mind how you go. The line's wet.")] },
  plates: { first: [S('A woman with plates', "Don't stand in the light, love. They can see this door from the ring."), N('Love. Nobody has called me anything but Clerk and Sorrel for a season. I stood out of the light.')] },
  trimmer: { first: [S('A lamp trimmer', "Crew Three, wasn't it. I trimmed the lamps over Bank Seven nine years before they brought me up."), N('He said it to the wick he was cutting. Then he turned his head and looked at me, the way you look at somebody who has spoken. I had not spoken.'), S('A lamp trimmer', "We hummed for her. Up here. They can't hear it through the stone.")] },
  bank: { first: [N('The Spire breathes through valves like anybody. Twelve wheels on this landing, a gauge over each, and on every body the same foundry mark as Bank Seven.'), { find: 'f_spirebank' }, N('The Accredited do not know that they have them. Somebody else has always turned them.')] },
  stairs: { first: [N('Nine hundred steps down the outside of the Spire, with the line down the middle of every one. The wind comes up it. It smells of the kitchens, and under that, a long way under, of hot iron.')] },
  back: (heard) => [N('There is a line painted on the floor. On one side they call me Clerk.'), N(heard ? 'On the other they call me Brennick, very quietly.' : 'On the other they know exactly what I am, and have told nobody. I have never been so safe as I was on the wrong side of that paint.')],
};

// ---------------------------------------------------------------- the book (canon: bible v0.74, the night before the Stair)
// Canon: Kestrel brings the Array board's own copy of the Count, which her engineers set the banks from. He
// carries days across it so that every tier is sent what it is owed; the Spire's rings give up what they were
// hoarding; Tier Four, struck and BALANCED with nothing, is written back in. The last red line is his own:
// "Brennick, K. Tier Six. Owed: nine years." He writes it in black. The banks turn to the new figures at first
// bell. The bible says where and how is not the owner's. PROVISIONAL and OURS: the figures, six rings, three tiers,
// and that it is done at a table in his room. The words on the page are the bible's.
export const BOOK = {
  rings: [['First ring', 40], ['Second ring', 30], ['Third ring', 25], ['Fourth ring', 20], ['Fifth ring', 15], ['Sixth ring', 10]],
  tiers: [['Tier Four', 55, 'Struck. BALANCED.'], ['Tier Five', 35, ''], ['Tier Six', 50, '']],
  last: 'Brennick, K. Tier Six. Owed: nine years.',
};
