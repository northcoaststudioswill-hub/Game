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
// 'kael' turns to him, 'wall' faces the wall, 'ring' looks along it), how (stand | clerk | kneel | palm | work), and where they
// look. at: where he stands himself for it, and his bearing in degrees. All of that is staging, and OURS
export const RING = {
  // ------------------------------------------------------------ a window
  sky: { visits: [
    { era: 1, lines: [N('The sky. It goes up and does not stop. I counted four hundred lights in it before I understood that they were not lamps, and that nobody trims them.'), N('I did not sleep the first month. I still stand with my back to these when I can.')] },
    { era: 2, lines: [N('I can look at it now for the length of a count. One. Two. At eleven I look away. It is not the sky\'s fault.')] },
    { era: 3, lines: [N('I looked at it for the whole of a count. There is no ceiling. There was never going to be one. I have stopped waiting.')] }] },
  // ------------------------------------------------------------ the bell, and the plate under it
  bellp: { visits: [
    { era: 1, wide: true, front: true, cast: [{ who: 'porter1', dx: -1.5, on: 'line', face: 'ring', pose: 'stand' }, { who: 'porter2', dx: 1.7, on: 'line', face: 'ring-', pose: 'stand' }, { who: 'clerk4', dx: 3.6, dz: 1.55, face: 'ring-', pose: 'clerk' }],
      lines: [N('A gilt plate under the bell. ONE: A CLERK. TWO: A HOUSE. THREE: A MARSHAL. Below that the metal has been left bare. Nobody rings for the High Auditor.'), { find: 'f_bellplate' }, N('Below we had one bell, and it meant get up. Nobody had to be told what to do with their knees.'),
        { fx: 'bell', n: 1 }, { fx: 'kneel', v: 1 },
        N('One bell. Somewhere along the ring a clerk has come out of his door.'),
        N('Both porters go down on the paint where they stand. One knee, head low, as if somebody had cut a string. The clerk walks between them without altering his step.'),
        { choice: [
          { t: 'Keep walking. Eyes front.', s: -1, then: [N('I kept walking. My knees did not want to. They had a lifetime of bells in them and they wanted the floor. I got them past it.')] },
          { t: 'Look at them.', s: 1, then: [N('I looked. The older one had put his hand flat on the floor to get down, and I knew the knuckles. Every valve hand on Tier Six has them.'), N('Somebody across the ring was looking at me looking.')] },
          { t: 'Say it. "Get up."', s: 2, then: [K('Get up.'), N('Neither of them moved. A clerk has no bell that means get up. I had given an order that does not exist, in a voice from six tiers down.'), N('Ilse had warned me about that. She said it was how the last one was caught.')] }] },
        { fx: 'kneel', v: 0 }, N('The bell stopped. They got up and stepped back onto the line, and the ring went on as if nothing had knelt.')] },
    { era: 2, wide: true, front: true, cast: [{ who: 'porter1', dx: -1.5, on: 'line', face: 'ring', pose: 'stand' }, { who: 'porter2', dx: 1.7, on: 'line', face: 'ring-', pose: 'stand' }, { who: 'clerk4', dx: 3.0, dz: 0.5, face: -0.9, pose: 'clerk' }],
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
    { era: 1, at: [0, 0.1, 0], cast: [{ who: 'clerk4', dx: 1.25, dz: 0.1, face: 'wall-', pose: 'clerk', look: 'lamp' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel. One hears the Count has a new hand. One hears the hand is quick.'),
        N('He says it to the lamp across the ring. He has not turned his head. Nobody up here turns their head. A voice is enough to know a rank by, so a face is a thing one does not spend.'),
        { choice: [
          { t: 'Turn and look at him while he speaks.', s: 1, turn: true, then: [N('I turned to him. It is what you do. Somebody speaks and you give them your face, so that they know the air was not wasted.'), S('A clerk of the fourth ring', '...Is something the matter with one\'s collar, Sorrel?'), N('He wrote nothing down. He did not need to. Up here everybody keeps a column.')] },
          { t: 'Eyes front. Answer the lamp.', s: -1, then: [K('One is told so.'), S('A clerk of the fourth ring', 'Noted.'), N('Two men talking to a lamp. I have known furnace crews say more to each other through a wall.')] }] },
        S('A clerk of the fourth ring', 'Noted, Sorrel.'), N('It is what they say for goodnight. It is also what they say for everything else.')] },
    { era: 2, at: [0, 0.1, 0], cast: [{ who: 'clerk4', dx: 1.25, dz: 0.1, face: 'wall-', pose: 'clerk', look: 'lamp' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel. One hears Tier Four is to be balanced. One hears it will be your pen.'),
        { choice: [
          { t: 'Look at him. "Eleven hundred people."', s: 1, turn: true, then: [K('Eleven hundred people.'), N('I said it to his face. He looked at my mouth as though it had done something in public.'), S('A clerk of the fourth ring', 'Eleven hundred lines, Sorrel. One says lines.')] },
          { t: 'Eyes front. "One has not seen the order."', s: -1, then: [K('One has not seen the order.'), S('A clerk of the fourth ring', 'No. One never has, until it is on the desk.'), N('He sounded almost kind. He has signed them too.')] }] },
        S('A clerk of the fourth ring', 'One says lines, Sorrel.'), N('He says it to the lamp.')] },
    { era: 3, at: [0, 0, 0], cast: [{ who: 'clerk4', dx: 2.1, dz: 1.3, face: 'wall-', pose: 'clerk', look: 'lamp' }], front: true,
      lines: [S('A clerk of the fourth ring', 'Sorrel.'),
        N('Only the name. For two years he has had something to say to the lamp about me. Tonight he has nothing, and he has crossed to the far side of the ring to say it.'),
        { choice: [
          { t: 'Eyes front. "One bids you good evening."', s: -1, then: [K('One bids you good evening.'), S('A clerk of the fourth ring', '...Noted.'), N('He let his breath go. I had given him nothing to carry.')] },
          { t: 'Look at him. Ask what he has heard.', s: 1, turn: true, then: [K('What has one heard?'), S('A clerk of the fourth ring', 'One hears nothing, Sorrel. One is on the fourth ring.'), N('He was afraid. Not of me. Of standing beside me when it came.')] }] },
        N('He has found something to read on the wall.')] }] },
  // ------------------------------------------------------------ Sable's stall
  stall: { visits: [
    { era: 1, at: [0.7, -0.08, -115], cast: [{ who: 'sable', dx: -0.42, dz: -1.0, face: 0.75, pose: 'stand', look: 'k' }],
      lines: [S('Sable', "Chard, kale, and a thing the kitchens call sorrel. I thought you'd want that one."),
        N('Cold crates off Freight Three, chalked in her hand. The kitchens send down what the third ring leaves. She sells half of it to clerks at a mark-up, and the other half does not appear in anybody\'s book.'), { find: 'f_greens' },
        N('She is the only person on this ring who knows what I am. She has never once looked as though she did.'),
        { choice: [
          { t: '"Ta, Sable."', s: 1, then: [K('Ta, Sable.'), S('Sable', 'Clerk will want it wrapped.'), N('She said it loudly, for the ring, and under it she gave me a look that would have stripped paint. Ta is a Tier Six word. I had said it with a sun on my collar.')] },
          { t: '"One will take the sorrel."', s: -1, then: [K('One will take the sorrel.'), S('Sable', 'Noted, Clerk.'), N('She wrapped it in a page off a dock manifest. Inside, in chalk, a four and a nine. Crates that went down this week, and the tier they went to. I ate the greens and burned the paper.')] }] },
        S('Sable', "That's the lot, Clerk. Unless you're buying the crate.")] },
    { era: 2, at: [0.7, -0.08, -115], cast: [{ who: 'sable', dx: -0.42, dz: -1.0, face: 0.75, pose: 'stand', look: 'k' }],
      lines: [S('Sable', "Thin tonight. Tier Four's crates didn't come up. Don't ask me why. I only read the chalk."),
        N('She was asking me why. I am the Count. If a tier stops sending crates up, it is because somebody on my floor has stopped sending air down.'),
        { choice: [
          { t: '"I\'ll find out."', s: 1, then: [K("I'll find out."), S('Sable', 'Clerk will want the kale, then.'), N('Loudly. I had said I, and not one. Four years of practice, and it fell out of my mouth over a crate of kale.')] },
          { t: '"One will take what there is."', s: -1, then: [K('One will take what there is.'), S('Sable', 'Noted.'), N('She put a stalk of something in with it that I had not paid for. It is the nearest she comes to saying anything.')] }] },
        S('Sable', 'Come back when there are crates, Clerk.')] },
    { era: 3, at: [0.7, -0.08, -115], cast: [{ who: 'sable', dx: -0.42, dz: -1.0, face: 0.75, pose: 'stand', look: 'k' }],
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
    { era: 2, at: [0, 0.1, 100], cast: [{ who: 'kestrel', dx: 1.22, dz: -0.27, face: -1.25, pose: 'palm', look: 'k' }],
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
    { era: 1, at: [0, 0, 90], cast: [{ who: 'porter1', dx: 1.15, dz: -1.1, face: -0.8, pose: 'stand', look: 'floor' }],
      lines: [N('A hand wide, ochre, and repainted every rest day by the people who have to walk it. It runs from the service stair to every lamp and every door, and nowhere else.'), { find: 'f_line' }, N('A porter who steps off it loses a day of air. Clerks are taught not to see it. I see nothing else.'),
        N('He has stepped off his line to let me by. I had not asked. I had not even slowed.'),
        N('He is looking at the floor a pace in front of my boots. That is where the service looks. Below, a man who would not meet your eye was a man about to rob you.'),
        { choice: [
          { t: 'Look him in the face. "Ta."', s: 1, then: [K('Ta.'), S('A porter', '...Clerk.'), N('His eyes came up before he could stop them. Then they went along the ring, to see who had heard me. I had cost him that. I walked on.')] },
          { t: 'Eyes front. Walk through the space he has made.', s: -1, then: [N('I walked through the space he had made as if it had always been there. It is the hardest thing I do in a day. Behind me I heard him step back onto the paint.')] }] },
        N('He is back on the paint, with his eyes where they belong. I have done enough to him for one night.')] },
    { era: 2, at: [0, 0.1, 90], cast: [{ who: 'porter2', dx: 1.3, on: 'line', face: -1.35, pose: 'stand', look: 'floor' }],
      lines: [N('He does not step off the line for me. The one who did is gone from this ring. Somebody saw a porter leave the paint for a clerk who had not asked, and wrote it down.'),
        { choice: [
          { t: 'Ask him where the other porter went.', s: 1, then: [K('There was another man on this length.'), S('A porter', "Don't know any other, Clerk."), N('He knew. He said it to the floor, quickly, and his hand closed. A clerk does not notice which porter. I had just told him that I count them.')] },
          { t: 'Walk on. A clerk does not notice which porter.', s: -1, then: [N('I walked on. I looked him up the same night, in the Count. He is breathing. They have moved him to the kitchens, and docked him the day.')] }] },
        N('He keeps to the paint. He has learned it from what happened to the last man. So have I.')] },
    { era: 3, at: [0, 0.1, 90], cast: [{ who: 'porter2', dx: 1.35, on: 'line', face: -1.15, pose: 'kneel', look: 'floor' }],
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

// ---------------------------------------------------------------- how each line is played (OURS: staging only; no words here)
// Keyed by how the line begins (the longest key that fits is used; 'Sable|' in front if two people say the same thing).
// cam: a person ('k' is him), 'two', 'wide', or { on, az, d, up } / { pt: [x, y, z] from where he is standing at the start }.
// f face, g gesture, look the head, iris the eyes alone, each a track "now 1.5:then"; turn (degrees), walk [dx, dz, after].
// Those are the speaker's (his own, for a thought); p and k direct everybody else.
const kc = (az, d = 1.5, up) => ({ on: 'k', az, d, up });
export const PLAY = {
  // ---- a window. He stands with his back to it when he can
  'The sky. It goes up and does not stop.': { cam: kc(104, 1.45), turn: 140, look: 'up', f: 'mask 3:bare' },
  'I did not sleep the first month.': { cam: kc(8, 1.5), turn: 5, look: '- 1:floor 4:-', f: 'bare 4:mask' },
  'I can look at it now for the length of a count.': { cam: kc(104, 1.45), turn: 140, look: 'up 4:right', f: 'mask 3.4:worry 6:mask' },
  'I looked at it for the whole of a count.': { cam: kc(104, 1.4), turn: 140, look: 'up', f: 'mask 3:bare 7:plain' },
  // ---- the bell
  'A gilt plate under the bell.': { cam: { pt: [0, 1.5, -0.77], az: 50, d: 1.45, up: 0.05 }, look: 'lamp', f: 'mask' },
  'Below we had one bell, and it meant get up.': { cam: kc(12, 1.5), turn: 20, look: '-', f: 'bare 3:mask' },
  'One bell. Somewhere along the ring': { cam: { on: 'clerk4', az: -50, d: 1.8 }, f: 'mask', turn: 0, p: { clerk4: { f: 'polite', look: 'lamp' } } },
  'Both porters go down on the paint': { cam: { on: 'wide' }, f: 'mask', look: '-', p: { clerk4: { f: 'polite', look: 'lamp', walk: [-3.0, 1.55, 0.6], pace: 1.05, turn: 120, turnT: 0.5 } } },
  'I kept walking. My knees did not want to.': { cam: kc(38, 1.6), walk: [0.75, 0.05, 0.3], pace: 0.7, turn: 90, look: '-', f: 'mask 1.2:bare 6:mask' },
  'I looked. The older one had put': { cam: { on: 'porter2', az: -58, d: 1.75, up: 0 }, turn: 75, look: 'porter2', f: 'bare', p: { porter2: { look: '-' } } },
  'Somebody across the ring was looking at me looking.': { cam: { on: 'clerk4', az: 72, d: 1.45 }, look: 'porter2', f: 'bare', p: { clerk4: { f: 'uneasy 1.4:polite', look: 'lamp 0.4:k' } } },
  'Get up.': { cam: kc(14, 1.35), turn: 40, look: 'porter2', f: 'bare' },
  'Neither of them moved.': { cam: { on: 'wide', d: 3.6 }, look: 'floor', f: 'worry' },
  'Ilse had warned me about that.': { cam: kc(10, 1.45), turn: 10, look: 'floor 3:-', f: 'worry 3.5:mask' },
  'The bell stopped. They got up': { cam: { on: 'wide' }, f: 'mask', look: '-', turn: 0 },
  'Two bells. A House is on the ring.': { cam: { on: 'wide' }, turn: 0, look: '-', f: 'mask' },
  'The porters go down. So do the clerks': { cam: kc(-8, 1.5), look: '- 5:floor', iris: '- 2.5:right 4:-', f: 'mask 4:worry' },
  'I bowed. A boy in House colours': { cam: kc(-14, 1.45, -0.18), look: 'floor', f: 'lowered 3:set 7:lowered' },
  'I did not bow. I had won their Assay': { cam: kc(-10, 1.45), look: 'lamp', f: 'set 4:mask' },
  'It had not. The boy in House colours noticed.': { cam: { on: 'clerk4', az: -20, d: 1.45 }, f: 'mask 1:worry', p: { clerk4: { f: 'lowered 2.2:uneasy', look: 'floor 2.2:k' } } },
  'They got up. Nobody had looked at anybody.': { cam: { on: 'wide' }, look: '-', f: 'mask' },
  // ---- the clerk of the fourth ring, and the lamp across it. Neither turns his head; his eyes slide
  'Sorrel. One hears the Count has a new hand.': { cam: { on: 'clerk4', az: 12, d: 1.45 }, f: 'polite', look: 'lamp', iris: '- 2.3:k 3.6:-', k: { f: 'mask', look: 'lamp' } },
  'He says it to the lamp across the ring.': { cam: { on: 'two', az: -6 }, f: 'mask', look: 'lamp', iris: '- 2:clerk4 3.2:-' },
  'I turned to him. It is what you do.': { cam: kc(38, 1.5), f: 'bare', turn: 80, look: 'clerk4', p: { clerk4: { f: 'uneasy', look: 'lamp' } } },
  "...Is something the matter with one's collar": { cam: { on: 'clerk4', az: -8, d: 1.3 }, f: 'uneasy', look: 'lamp', iris: 'k 0.8:- 1.6:k 2.6:-', g: 'collar', k: { f: 'bare', look: 'clerk4' } },
  'He wrote nothing down. He did not need to.': { cam: kc(4, 1.5), turn: 0, look: 'clerk4 1.2:lamp', f: 'worry 2:mask', p: { clerk4: { f: 'polite' } } },
  'One is told so.': { cam: kc(-10, 1.45), look: 'lamp', f: 'mask' },
  'A clerk of the fourth ring|Noted.': { cam: { on: 'clerk4', az: 10, d: 1.4 }, f: 'polite', g: 'nod 0.7:-', look: 'lamp' },
  'Two men talking to a lamp.': { cam: { on: 'two', az: -6 }, look: 'lamp', f: 'mask 3:smirk 5.5:mask' },
  'Noted, Sorrel.': { cam: { on: 'clerk4', az: 10, d: 1.4 }, f: 'polite', g: '- 0.4:nod 1.1:-', look: 'lamp', iris: '- 0.5:k 1.2:-', turn: 0, k: { look: 'lamp', f: 'mask' } },
  'It is what they say for goodnight.': { cam: kc(-12, 1.6), turn: 0, look: 'lamp', iris: '- 1.5:right 3:-', f: 'mask', p: { clerk4: { look: '-', walk: [4.2, 0.4, 0.3], pace: 0.95 } } },
  'Sorrel. One hears Tier Four is to be balanced.': { cam: { on: 'clerk4', az: 12, d: 1.45 }, f: 'polite 2.6:plain', look: 'lamp', iris: '- 3:k 4:-', k: { look: 'lamp', f: 'mask 2:worry' } },
  'Eleven hundred people.': { cam: kc(36, 1.4), turn: 80, look: 'clerk4', f: 'set' },
  'I said it to his face. He looked at my mouth': { cam: { on: 'clerk4', az: -10, d: 1.4 }, look: 'clerk4', f: 'set', p: { clerk4: { f: 'uneasy', look: 'lamp', iris: 'k', g: '- 1.5:cuff' } } },
  'Eleven hundred lines, Sorrel.': { cam: { on: 'clerk4', az: 8, d: 1.4 }, f: 'plain', look: 'lamp', iris: '- 1.6:k 2.4:-' },
  'One has not seen the order.': { cam: kc(-10, 1.45), look: 'lamp', f: 'mask' },
  'No. One never has, until it is on the desk.': { cam: { on: 'clerk4', az: 10, d: 1.4 }, f: 'plain 1.4:lowered', look: 'lamp 1.6:floor' },
  'He sounded almost kind.': { cam: { on: 'two', az: -6 }, f: 'mask 1:bare', look: 'lamp', iris: '- 1:clerk4', p: { clerk4: { f: 'lowered 3:polite', look: 'floor 3:lamp' } } },
  'One says lines, Sorrel.': { cam: { on: 'clerk4', az: 10, d: 1.4 }, f: 'polite', look: 'lamp', k: { turn: 0, look: 'lamp', f: 'mask' } },
  'He says it to the lamp.': { cam: { on: 'two', az: -6 }, turn: 0, look: 'lamp', f: 'mask 1:grief' },
  'A clerk of the fourth ring|Sorrel.': { cam: { on: 'clerk4', az: 20, d: 1.55 }, f: 'uneasy', look: 'lamp', g: 'wring' },
  'Only the name. For two years he has had': { cam: { on: 'two', d: 2.9, az: 6 }, f: 'worry', look: '-', iris: '- 1:clerk4', p: { clerk4: { f: 'uneasy', look: 'lamp', iris: '- 2:k 2.8:-', g: 'wring' } } },
  'One bids you good evening.': { cam: kc(-6, 1.45), look: 'lamp', f: 'mask' },
  '...Noted.': { cam: { on: 'clerk4', az: 14, d: 1.4 }, f: 'uneasy 0.7:polite', look: 'lamp', g: '- 0.5:nod' },
  'He let his breath go.': { cam: { on: 'two', d: 2.9, az: 6 }, f: 'mask 2:grief', look: 'lamp', p: { clerk4: { f: 'polite', look: 'lamp' } } },
  'What has one heard?': { cam: kc(14, 1.45), turn: 58, look: 'clerk4', f: 'plain' },
  'One hears nothing, Sorrel.': { cam: { on: 'clerk4', az: 12, d: 1.35 }, f: 'worry', look: 'lamp 1:floor 2.2:lamp', iris: '- 0.6:k 1:-', g: 'wring' },
  'He was afraid. Not of me.': { cam: { on: 'two', d: 2.9, az: 6 }, turn: 40, look: 'clerk4', f: 'bare', p: { clerk4: { f: 'worry', look: 'lamp', g: 'wring' } } },
  'He has found something to read on the wall.': { cam: { on: 'two', d: 3.0, az: 6 }, turn: 5, look: '-', f: 'mask 2:grief', p: { clerk4: { f: 'lowered', look: 'sky', walk: [2.9, 1.85, 0.2], turn: 10, pace: 0.7 } } },
  // ---- Sable's stall
  'Chard, kale, and a thing the kitchens call sorrel.': { cam: { on: 'sable', az: 20, d: 1.5 }, f: 'warm 1.7:cagey', look: 'crates 1.7:k', g: 'offer 2:lean', k: { f: 'mask', look: 'sable' } },
  'Cold crates off Freight Three': { cam: { pt: [-0.55, 1.05, -0.95], az: 14, d: 1.6, up: 0.5 }, f: 'mask', look: 'crates', p: { sable: { f: 'cagey', look: 'crates', g: 'sort' } } },
  'She is the only person on this ring who knows': { cam: { on: 'two', d: 2.2, az: 8 }, f: 'mask 3:bare', look: 'sable', p: { sable: { f: 'mask', look: 'crates', g: 'sort' } } },
  'Ta, Sable.': { cam: kc(-62, 1.4), look: 'sable', f: 'warm' },
  'Clerk will want it wrapped.': { cam: { on: 'sable', az: 18, d: 1.4 }, f: 'cagey 0.5:stern', look: 'right 0.7:k', g: 'wrap' },
  'She said it loudly, for the ring': { cam: kc(-58, 1.5), look: 'sable 2:floor 5:sable', f: 'worry 6:mask', g: '- 5:collar', p: { sable: { f: 'stern', look: 'k', g: 'wrap' } } },
  'One will take the sorrel.': { cam: kc(-62, 1.4), look: 'sable', iris: '- 0.6:crates', f: 'mask' },
  'Noted, Clerk.': { cam: { on: 'sable', az: 20, d: 1.4 }, f: 'cagey', look: 'k 0.6:crates', g: 'wrap' },
  'She wrapped it in a page off a dock manifest.': { cam: { on: 'two', d: 2.2, az: 8 }, look: 'sable 2:hands', f: 'mask 5:bare', p: { sable: { f: 'mask', look: 'crates 3:right', g: 'wrap 4:lean' } } },
  "That's the lot, Clerk.": { cam: { on: 'sable', az: 20, d: 1.45 }, f: 'cagey', look: 'k', g: 'lean', k: { f: 'mask', look: 'sable' } },
  "Thin tonight. Tier Four's crates didn't come up.": { cam: { on: 'sable', az: 18, d: 1.4 }, f: 'plain 5:cagey', look: 'crates 1.2:k 4.6:crates', g: 'lean', k: { f: 'mask', look: 'sable' } },
  'She was asking me why.': { cam: kc(-58, 1.45), look: 'sable 3:floor', f: 'bare 3:grief', p: { sable: { f: 'plain', look: 'k', g: 'lean' } } },
  "I'll find out.": { cam: kc(-62, 1.35), look: 'sable', f: 'plain' },
  'Clerk will want the kale, then.': { cam: { on: 'sable', az: 18, d: 1.4 }, f: 'cagey', look: 'right 1:k', g: 'wrap' },
  'Loudly. I had said I, and not one.': { cam: kc(-58, 1.5), look: 'sable 1.5:floor', f: 'worry 5:mask', g: '- 3:cuff' },
  'One will take what there is.': { cam: kc(-62, 1.4), look: 'sable', iris: '- 0.6:crates', f: 'mask' },
  'Sable|Noted.': { cam: { on: 'sable', az: 20, d: 1.4 }, f: 'plain', look: 'k 0.6:crates', g: 'sort' },
  'She put a stalk of something in with it': { cam: { on: 'two', d: 2.1, az: 8 }, look: 'crates 2:sable', f: 'mask 3:warm', p: { sable: { f: 'warm', look: 'crates 3:k', g: 'wrap' } } },
  'Come back when there are crates, Clerk.': { cam: { on: 'sable', az: 20, d: 1.45 }, f: 'warm 1.4:plain', look: 'k', g: 'lean' },
  "Don't buy tonight. Two men have been reading": { cam: { on: 'sable', az: 16, d: 1.3 }, f: 'plain', look: 'k', iris: 'crates 0.8:k 2.4:right 3.4:k', g: 'sort', k: { f: 'mask', look: 'crates' } },
  'She said it without moving her mouth much.': { cam: { on: 'two', d: 2.2, az: 8 }, look: 'crates', iris: '- 1:left 2:-', f: 'mask', p: { sable: { f: 'mask 2.4:cagey', look: 'crates 2.4:right', g: 'sort 2.4:lean' } } },
  'Nothing fit for a clerk, Clerk.': { cam: { on: 'sable', az: 22, d: 1.45 }, f: 'cagey 1.8:plain', look: 'right 0.7:k', g: 'lean' },
  'I walked on. It was the only kindness': { cam: kc(34, 1.7), walk: [2.3, 0.5, 0.2], pace: 0.75, turn: 90, look: '-', f: 'mask 3:grief', p: { sable: { f: 'plain', look: 'k 2.5:crates' } } },
  'Go down tonight, Sable.': { cam: kc(-62, 1.35), look: 'sable', f: 'worry', g: 'bend' },
  'I know where the stair is.': { cam: { on: 'sable', az: 18, d: 1.3 }, f: 'plain', look: 'k 1.2:right', g: '-' },
  'I had warned her out loud, on the ring.': { cam: { on: 'two', d: 2.2, az: 8 }, look: 'sable 5:-', f: 'worry 5:grief', shutter: 3, p: { sable: { f: 'stern', look: 'k 1.6:crates' } } },
  // ---- the engineer's door, and the riser
  'DRAY, K. ENGINEER. EAST MANIFOLD.': { cam: kc(98, 1.75), turn: 140, look: 'lamp', f: 'mask' },
  'The riser runs up the wall beside the door.': { cam: kc(86, 1.55), turn: 145, look: 'pipe', f: 'mask 2:bare' },
  'Sorrel. Come and put a hand on this.': { cam: { on: 'kestrel', az: -28, d: 1.45 }, f: 'worry 2:eager', look: 'pipe 0.5:k', k: { f: 'mask', look: 'kestrel' } },
  'She was standing in the ring with her palm flat': { cam: { on: 'two', d: 2.2 }, f: 'mask', look: 'kestrel', p: { kestrel: { f: 'eager', look: 'pipe 4:k' } } },
  'And she had turned her head to say it.': { cam: kc(40, 1.5), look: 'kestrel', f: 'mask 1.5:bare 6:mask', p: { kestrel: { f: 'eager', look: 'k' } } },
  'It was running a breath short.': { cam: { on: 'two', d: 1.8, az: 6 }, look: 'pipe', f: 'plain 4:bare 7:grief', p: { kestrel: { f: 'eager', look: 'k', g: '-' } } },
  'East manifold. A seat is lifting.': { cam: kc(38, 1.35), look: 'pipe 1.8:kestrel', f: 'plain' },
  '...Yes. That is what one thought.': { cam: { on: 'kestrel', az: -26, d: 1.35 }, f: 'warm 1.8:eager', look: 'k', iris: '- 2.2:pipe 3.2:k' },
  'She was not looking at the pipe any more.': { cam: { on: 'two', d: 1.8, az: 8 }, turn: 100, look: 'kestrel 2:hands', f: 'worry 6:mask', g: '- 1.5:palms 3.6:cuff', glove: 3.8, p: { kestrel: { f: 'eager', look: 'hands' } } },
  'One reads the board, Engineer.': { cam: kc(58, 1.45), look: '-', f: 'mask' },
  'The board says it is well.': { cam: { on: 'kestrel', az: -28, d: 1.4 }, f: 'plain 3.4:mask', look: 'k 2.6:pipe 4:k' },
  'She kept her hand where it was.': { cam: { on: 'two', d: 2.3, az: 10 }, f: 'mask 3:grief', turn: 40, look: '- 2:kestrel 4:-', p: { kestrel: { f: 'eager', look: 'pipe', pose: 'ear2' } } },
  'Four beats and a catch. One is not imagining it.': { cam: { on: 'kestrel', az: -24, d: 1.35 }, f: 'eager', look: 'k', iris: 'pipe 1.7:k', pose: 'ear2' },
  'DRAY, K. No lamp.': { cam: kc(98, 1.6), turn: 140, look: 'lamp', f: 'mask 3:grief' },
  'The paint is worn off the riser beside her door': { cam: kc(86, 1.5), turn: 145, look: 'pipe', f: 'bare 5:grief' },
  // ---- the painted line
  'A hand wide, ochre, and repainted every rest day': { cam: { on: 'k', az: 48, d: 2.6, up: 0.35 }, look: 'line', f: 'mask' },
  'A porter who steps off it loses a day of air.': { cam: kc(50, 1.5), look: 'line 2.6:-', f: 'plain 3:mask 5:bare' },
  'He has stepped off his line to let me by.': { cam: { on: 'two', d: 2.3, az: 6 }, look: '-', iris: '- 1:porter1', f: 'mask', p: { porter1: { look: 'floor' } } },
  'He is looking at the floor a pace in front': { cam: { on: 'porter1', az: -14, d: 1.5, up: -0.12 }, look: '-', iris: 'porter1', f: 'mask 3:bare', p: { porter1: { look: 'floor', g: 'wring' } } },
  'Ta.': { cam: kc(72, 1.35), turn: 115, look: 'porter1', f: 'warm' },
  '...Clerk.': { cam: { on: 'porter1', az: -14, d: 1.35, up: -0.04 }, f: 'lowered 0.2:fear', look: 'floor 0.2:k 1:right', g: 'wring' },
  'His eyes came up before he could stop them.': { cam: { on: 'porter1', az: -14, d: 1.5, up: -0.04 }, turn: 90, look: 'porter1 4:-', f: 'worry 5:mask', p: { porter1: { f: 'fear 1.6:worry 5:lowered', look: 'k 1.4:right 5:floor', g: 'wring' } } },
  'I walked through the space he had made': { cam: kc(40, 1.6), walk: [2.5, 0, 0.2], pace: 0.6, turn: 90, look: '-', iris: '- 6:left', f: 'mask 4:bare', p: { porter1: { look: 'floor', walk: [1.0, -0.55, 4.8], turn: 85, pace: 0.6 } } },
  'He is back on the paint, with his eyes where': { cam: { on: 'two', d: 2.3, az: -4 }, look: '-', f: 'grief 4:mask', p: { porter1: { look: 'floor', walk: [1.15, -0.55], turn: 80 } } },
  'He does not step off the line for me.': { cam: { on: 'two', d: 2.3, az: -4 }, look: '- 3:porter2 6:-', f: 'mask 4:grief', p: { porter2: { look: 'floor' } } },
  'There was another man on this length.': { cam: kc(50, 1.35), look: 'porter2', turn: 105, f: 'plain' },
  "Don't know any other, Clerk.": { cam: { on: 'porter2', az: -26, d: 1.35, up: -0.05 }, f: 'worry 1:lowered', look: 'floor', g: '- 0.6:fist' },
  'He knew. He said it to the floor, quickly': { cam: { on: 'two', d: 2.0, az: -4 }, look: 'porter2 5:-', f: 'worry 5:mask', p: { porter2: { look: 'floor', g: 'fist' } } },
  'I walked on. I looked him up the same night': { cam: kc(40, 1.6), walk: [2.6, 0.25, 0.2], pace: 0.6, turn: 90, look: '-', f: 'mask 3:plain 6:grief', p: { porter2: { look: 'floor' } } },
  'He keeps to the paint. He has learned it': { cam: { on: 'porter2', az: -24, d: 1.7 }, look: '-', f: 'mask', p: { porter2: { look: 'floor', g: 'strapL' } } },
  'He went down before I reached him.': { cam: { on: 'two', d: 2.5, az: -4 }, look: 'porter2', f: 'worry', p: { porter2: { look: '-' } } },
  'They kneel when a bell rings.': { cam: kc(46, 1.5), look: 'porter2 4:up', f: 'plain 5:worry' },
  'He was not kneeling to a clerk.': { cam: { on: 'porter2', az: 14, d: 1.7, up: 0 }, look: 'up', f: 'worry', p: { porter2: { look: '-' } } },
  'I walked past him. I did not look down.': { cam: kc(40, 1.6), walk: [2.6, 0.3, 0.2], pace: 0.6, turn: 90, look: '-', f: 'mask 3:grief 7:mask' },
  'Who told you to kneel?': { cam: kc(50, 1.4), look: 'porter2', turn: 105, f: 'bare', g: 'bend' },
  'Nobody, Clerk.': { cam: { on: 'porter2', az: -12, d: 1.3, up: -0.2 }, f: 'fear 1:lowered', look: '-', iris: '- 0.4:k 1:-' },
  'It was true. That was the worst of it.': { cam: kc(48, 1.45), look: 'porter2 2:-', f: 'grief' },
  'He has not got up.': { cam: { on: 'porter2', d: 2.1, az: 14, up: 0.1 }, look: '-', turn: 90, f: 'mask 3:worry', p: { porter2: { look: '-' } } },
  // ---- two doors
  'ALDANE, M. SECOND CLERK.': { cam: kc(98, 1.75), turn: 140, look: 'lamp 3:floor', f: 'mask 4:bare' },
  'She has not found a wrong one yet.': { cam: kc(14, 1.5), turn: 25, look: '-', f: 'smirk 3.6:bare 6.5:mask' },
  'ALDANE, M. Her lamp is out.': { cam: kc(102, 1.5), turn: 145, look: 'floor', f: 'worry 2:grief' },
  'SORREL, E. CLERK OF THE COUNT. Somebody has pushed': { cam: { on: 'k', az: -4, d: 1.9, up: 0.05 }, turn: -55, look: 'floor', f: 'mask 4:worry' },
  'I had been noticed. Up here that is the first': { cam: kc(34, 1.45), turn: 80, look: 'right 3:-', f: 'worry 5:mask' },
  "SORREL, E. CLERK OF THE COUNT. A dead boy's name": { cam: { on: 'k', az: -4, d: 1.9, up: 0.05 }, turn: -55, look: 'lamp', f: 'mask 3:grief' },
  'Nobody looked at me the whole length of the ring.': { cam: kc(34, 1.45), turn: 80, look: '-', f: 'mask 3:bare' },
  'I shut it behind me and stood with my back against it': { cam: kc(30, 1.7, 0.1), turn: 75, look: '- 2:hands', g: 'cuff 2.4:palms', bare: 2.4, f: 'mask 2.2:bare 5:grief' },
  'SORREL, E. The door was not quite shut.': { cam: { on: 'k', az: -4, d: 1.8, up: 0.05 }, turn: -55, look: 'lamp', f: 'mask 2:worry' },
  'Nothing had been taken. On the desk lay my gloves': { cam: kc(24, 1.45), turn: 65, look: '- 1.5:floor', f: 'plain 4:worry' },
  'She sent for me in the morning.': { cam: kc(34, 1.4), turn: 80, look: '-', f: 'bare 1.2:mask' },
  // ---- behind the painted line. Here they ease; here they look at him
  'Behind the kitchens there is a door no clerk uses': { cam: kc(36, 2.4, 0.1), look: '-', f: 'mask 5:bare' },
  'That night I stepped over it.': { cam: kc(36, 1.5), look: 'line 1.4:-', f: 'bare' },
  "Seat's lifting on this one.": { cam: { on: 'svc1', az: -24, d: 1.5 }, f: 'worry 3:plain', look: 'k', iris: 'wheel 1.6:k 3.4:wheel 4.6:k', k: { f: 'mask', look: 'svc1' } },
  'He had his palm flat on the pipe beside it.': { cam: { on: 'two', d: 2.0 }, look: 'pipe', f: 'mask 3:bare', p: { svc1: { f: 'plain', look: 'wheel' } } },
  "It's not the seat. Back it a quarter": { cam: kc(42, 1.4), look: 'svc1', iris: 'wheel 2:svc1', turn: 95, f: 'plain 2.6:warm', p: { svc1: { look: 'k', f: 'plain' } } },
  'He did it. The wheel sighed, and came home.': { cam: { on: 'two', d: 1.9 }, look: 'wheel', f: 'bare', p: { svc1: { pose: 'lay', turn: -72, look: 'wheel 1.6:k', f: 'eager' } } },
  '...Who taught you that, Clerk?': { cam: { on: 'svc1', az: -22, d: 1.35 }, f: 'eager', look: 'k', k: { look: 'svc1', f: 'bare' } },
  'A careful woman.': { cam: kc(38, 1.35), look: 'svc1 0.9:floor', f: 'warm 0.8:grief' },
  'Aye. She would have been.': { cam: { on: 'svc1', az: -22, d: 1.35 }, f: 'warm', look: 'k', g: '- 0.3:nod 1:-' },
  'He did not look at my collar again.': { cam: { on: 'svc1', az: -20, d: 1.55 }, look: 'svc1', f: 'bare', g: '- 1.5:cuff', p: { svc1: { f: 'plain', look: 'k 1:hands 5:wheel' } } },
  'Brennick.': { cam: { on: 'svc1', az: -20, d: 1.2 }, f: 'plain 0.7:warm', look: 'k', k: { f: 'bare', look: 'svc1' } },
  'I said nothing. I stood and watched': { cam: kc(42, 1.55), look: 'svc1', iris: 'wheel', behind: 1, f: 'mask 3:strain 5:mask', p: { svc1: { pose: 'work', turn: -118, look: 'wheel', f: 'stern' } } },
  "Don't trouble yourself, Clerk.": { cam: { on: 'svc1', az: -34, d: 1.4 }, turn: -84, f: 'warm', look: 'k', iris: 'k 2.8:wheel' },
  'He waited until I had turned away.': { cam: { on: 'two', d: 2.0 }, turn: -50, walk: [-0.85, 0.5, 0.3], pace: 0.8, look: 'floor', f: 'mask', p: { svc1: { pose: 'lay', turn: -72, look: 'pipe', f: 'plain' } } },
  "Mind how you go. The line's wet.": { cam: { on: 'svc1', az: -24, d: 1.45 }, f: 'warm', look: 'k 1.2:floor 2:k', g: '- 0.3:nod 1:-' },
  "Don't stand in the light, love.": { cam: { on: 'svc2', az: 38, d: 1.4 }, f: 'warm 1.8:worry', look: 'k 2:left 3.2:k', g: 'bend', k: { f: 'mask', look: 'svc2' } },
  'Love. Nobody has called me anything but': { cam: kc(-34, 1.45), look: 'svc2', f: 'bare 4.5:warm', walk: [0.05, 0.55, 5], pace: 0.6, turn: -100, p: { svc2: { f: 'warm', look: 'k' } } },
  "Crew Three, wasn't it. I trimmed the lamps": { cam: { on: 'svc3', az: 98, d: 1.4 }, f: 'plain 2:warm', look: 'wick', k: { f: 'mask', look: 'wick' } },
  'He said it to the wick he was cutting.': { cam: { on: 'two', d: 1.9 }, look: 'svc3', f: 'mask 3:bare', p: { svc3: { pose: 'lower', turn: -62, turnT: 1.6, look: 'wick 2:k', f: 'warm' } } },
  'We hummed for her. Up here.': { cam: { on: 'svc3', az: -20, d: 1.3 }, f: 'warm 2.4:grief 4:warm', look: 'k 2.6:up 4.2:k', pose: 'lower', turn: -62, k: { f: 'grief', look: 'svc3' } },
  'The Spire breathes through valves like anybody.': { cam: kc(98, 1.6, 0.04), turn: 150, look: 'lamp', f: 'mask 3:bare' },
  'The Accredited do not know that they have them.': { cam: kc(14, 1.45), turn: 30, look: '-', f: 'smirk 3.4:plain' },
  'Nine hundred steps down the outside of the Spire': { cam: kc(46, 1.6), look: 'sky', f: 'mask 6:bare' },
  'There is a line painted on the floor.': { cam: kc(-30, 1.5), turn: -70, look: 'floor', f: 'mask' },
  'On the other they call me Brennick': { cam: kc(16, 1.4), turn: 30, look: '-', f: 'bare 2:warm' },
  'On the other they know exactly what I am': { cam: kc(16, 1.4), turn: 30, look: '-', f: 'plain 4:bare' },
  // ---- what is there after
  'The shutter is down.': { cam: kc(40, 2.2, 0.08), look: 'lamp 1.4:floor', f: 'mask 1.6:grief' },
};
// ---- what he is looking at, close to, for part of a line, and then his face again: [set, shot, from, to], the last two as
// parts of the line's length (world/ringclose.js). OURS: which words are shown, and for how long
export const NEAR = {
  'The sky. It goes up and does not stop.': [['sky', 0, 0, 0.5]],
  'I can look at it now for the length of a count.': [['sky', 0, 0.1, 0.55]],
  'I looked at it for the whole of a count.': [['sky', 0, 0.12, 0.62]],
  'A gilt plate under the bell.': [['bellplate', 0, 0, 0.86]],
  'I looked. The older one had put': [['knuckles', 0, 0.14, 0.72]],
  'I bowed. A boy in House colours': [['boots', 0, 0.68, 1]],
  'She wrapped it in a page off a dock manifest.': [['manifest', 0, 0.24, 0.74]],
  'She put a stalk of something in with it': [['manifest', 1, 0, 0.58]],
  'DRAY, K. ENGINEER. EAST MANIFOLD.': [['dray', 0, 0, 0.36], ['dray', 1, 0.52, 1]],
  'The riser runs up the wall beside the door.': [['riser', 0, 0.3, 1]],
  'The paint is worn off the riser beside her door at the height of a hand. There is a second': [['riser', 1, 0, 0.8]],
  'The paint is worn off the riser beside her door at the height of a hand. I have never': [['riser', 0, 0, 0.46]],
  'ALDANE, M. SECOND CLERK.': [['aldane', 0, 0, 0.28], ['aldane', 1, 0.28, 0.74]],
  'ALDANE, M. Her lamp is out.': [['aldane', 2, 0, 0.7]],
  'SORREL, E. CLERK OF THE COUNT. Somebody has pushed': [['sorrel', 0, 0, 0.34], ['sorrel', 1, 0.42, 1]],
  "SORREL, E. CLERK OF THE COUNT. A dead boy's name": [['sorrel', 0, 0, 0.6]],
  'SORREL, E. The door was not quite shut.': [['sorrel', 2, 0, 0.66]],
  'Nothing had been taken. On the desk lay my gloves': [['gloves', 0, 0.24, 1]],
  'That night I stepped over it.': [['boots', 1, 0, 0.88]],
  'The Spire breathes through valves like anybody.': [['foundry', 0, 0.24, 0.62], ['foundry', 1, 0.62, 1]],
  'Nine hundred steps down the outside of the Spire': [['down', 0, 0, 0.64]],
};
const NKEYS = Object.keys(NEAR); export const nearOf = (text) => { const k = text && NKEYS.find(k => text.startsWith(k)); return k ? NEAR[k] : null; };
const KEYS = Object.keys(PLAY).sort((a, b) => b.length - a.length);
export const playOf = (who, text) => { const w = `${who || ''}|${text}`; const k = KEYS.find(k => text.startsWith(k) || w.startsWith(k)); return k ? PLAY[k] : null; };
