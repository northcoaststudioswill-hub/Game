/**
 * What is said in the street, by whoever has the say of it. Lists go in order: the first time, the second, the third;
 * after that nobody asks. `{x}` is somebody's first name. Everything here is said over a head or on the talk page.
 */

/** The three at the ropes. Nobody chose them for it; there was a list. */
export const SENTRIES = [
  {
    id: 'tace', name: 'Tace Oldroyd', seed: 24031,
    ask: ['Number.', 'Number. …Please. I’ve been told to add the please.', 'Number. I know. I know it’s you. Number.'],
    page: ['It’s number, and then rope. That’s the whole of it.', 'I ask, you say, it goes up. It’s not much of a talk. I’m not much of a talker.', 'You again. Good. I don’t have to do my face.'],
    nine: ['Nine. …It says “Post”. I’d have guessed higher. Go on.', 'Nine. Still nine. Mind your head.', 'Nine. I say it in my sleep, that one.'],
    gave: 'Nine’s a small Dunmore with a pencil. Nine’s been through. …You gave it away? I’ve no line for that. I’ll put “went through”.',
    struck: 'Nine’s been ruled off. Not by me. I’d have used a straighter ruler. …There’s a lamp-post over there I’ve to look at. It takes me a count of five.',
    none: 'No number. Right. …There’s a lamp-post over there I’ve to look at. It takes me a count of five.',
    borrow: 'That’s {x}’s number. You’re not {x}. …It’s the number that goes through. Nobody’s said who’s to be holding it.',
    parcel: ['Post. Post goes through. I had that in writing, and then I lost it, so it’s true.', 'Another one. It’s a busy street, for one that’s shut.', 'It’s always a parcel. I’ve never asked to see the label. I want you to know that I’ve never asked.'],
    leave: 'Suit yourself. …I’m to watch the rope. Nobody’s said a word about the gutters.',
    push: 'Don’t. …I’ve got a pole. I don’t want to have a pole.',
    won: 'Well. That’s the rope seen to. I’ll say it was the wind.', lost: 'There. Sit down a minute. I’ve got you. …It’s only a rope.', quits: 'Let’s both say that we didn’t.',
    over: ['You came down off that roof. I’m not writing “roof”. There isn’t a column.', 'I heard slates. I’ve put “cat”.', 'Big cat.'],
    warm: ['Up it goes.', 'Don’t stop. It’s heavy.'], work: 'Post. Go on.', again: 'You’re done. You’re in the book.',
    woken: 'Number. …Oh. How long have I been… Don’t tell me.', sees: 'Go on, then. In.',
  },
  {
    id: 'hobb', name: 'Hobb Larkin', seed: 24204,
    ask: ['Number, please! Any news? Number first. Then news.', 'Oh, it’s you! Number! Quick, before I think of something else to ask!', 'I’ve a new way of saying it. Ready? …Number. No? No.'],
    page: ['Eight hours, I’ve had. Eleven people, and a dog. I let the dog through.', 'I’m not supposed to chat. This isn’t chatting. This is asking at length.', 'I’ve been thinking about ropes. They’re only string that’s been told it’s important.'],
    nine: ['Nine! That’s a lovely number. It’s a six that’s stood up. In you go.', 'Nine! I had a bet with myself. I’ve won. I’ve lost, as well.', 'Nine. I’ll miss that one.'],
    gave: 'Quill Dunmore’s nine! Said it like somebody saying their own name. You did that? …Go on through. I’ll be telling people about this all day.',
    struck: 'They’ve crossed you off! I saw it go. I said, not the Post, who’ll bring us the… I didn’t say it loudly. Look, I’ve got to sneeze. It’s a long one. Mind the rope.',
    none: 'Not one? Not even a small one? …Look, I’ve got to sneeze. It’s a long one. Mind the rope.',
    borrow: 'You’re never {x}! I’ve met {x}! …Say something {x} would say. No, don’t, it’ll be rude. Go through.',
    parcel: ['Is there one for me? …No. No, there wouldn’t be. In you go.', 'Is it a big one? Don’t tell me. I’ll have a guess at it all afternoon.', 'You could write to me, you know. If you’re ever short of one.'],
    leave: 'You’re not going? You’ve only just… all right. I’ll be here. I’ll be looking down the street. I never look up. I get dizzy.',
    push: 'Oh, don’t, it was going so well!',
    won: 'I’ve never been knocked down by the Post before. I’ll dine out on that. If I’m let.', lost: 'I’ve got you. I’m so sorry. I’m better at this than I look. It’s a great pity.', quits: 'Oh, thank goodness. Shall we say it was a dance?',
    over: ['You were THAT side! You were up THERE! Do it again. No. Don’t. I’m on duty.', 'I’m going to say it was pigeons.', 'Pigeons again!'],
    warm: ['Here’s our own Post! Rope UP!', 'Look at that. Didn’t even have to break step.'], work: 'Go on, go on, it’ll get cold!', again: 'It’s you, from before! In you go!',
    woken: 'I was only… was I? Standing up? They’ll say that Larkin’s learned to be quiet. Thank you.', sees: 'In you go! What a day for it!',
  },
  {
    id: 'merrin', name: 'Merrin Ashby', seed: 24377,
    ask: ['Sorry. Number? Sorry.', 'It’s the number again. I do know you. I’ve to ask as if I don’t.', 'Number? I’ve been practising a deeper voice. That was it.'],
    page: ['It’s my first week. It was my first week last week, too. I’m hoping they won’t notice.', 'If you could sound a bit put out, that’d help. The Sergeant likes it to look like work.', 'I used to do bread. You don’t ask bread for its number.'],
    nine: ['Nine. Thank you. That was very clear. Some people mumble it.', 'Nine. Thank you. You’re the easiest one.', 'Nine. …You needn’t say it so kindly.'],
    gave: 'There’s a child who’s nine. They told me about you. They said you just handed it over. I’ve thought about it a good deal. …Go through. Please.',
    struck: 'You were nine. You’ve got a line through you. I’m meant to say something, and I’ve forgotten it. …I’m going to try and remember what it was. Over there. With my back to you.',
    none: 'Oh. Oh dear. I’m meant to say something, and I’ve forgotten what it was. …I’m going to try and remember. Over there. With my back to you.',
    borrow: 'It’s {x}’s. That’s allowed. Is that allowed? …I’m going to decide that it’s allowed. I’ve never decided anything here before.',
    parcel: ['Post! Oh, good. There’s a rule for that. I like it when there’s a rule.', 'Is it for somebody nice? …Sorry. That’s not on the list of things I ask.', 'Tell them I said… no. They won’t know who I am. Tell them anyway.'],
    leave: 'That’s all right. Lots of people don’t. …I’m not to let anybody under it. Nobody’s mentioned over.',
    push: 'Please don’t. I shan’t know how hard to do it.',
    won: 'I did say I shouldn’t know how. You were very gentle. Could you tell the Sergeant that I wasn’t?', lost: 'Oh no. I’ve won. I didn’t mean to win. Can you stand?', quits: 'Oh, thank you. I’d got something in my eye the whole time.',
    over: ['Were you… up? I’ve nothing to say about up. I’m so relieved.', 'I heard you, and I thought, that’s the Post, and I looked the other way.', 'I’ve started leaving the gutter clear.'],
    warm: ['It’s up. I saw you coming, so it’s up.', 'I’ve been holding it since you turned the corner.'], work: 'You’re busy. Go on. Sorry.', again: 'You’ve said it once. That’s plenty.',
    woken: 'I was thinking about bread. …I’d stopped, hadn’t I? Thank you. Go through whenever you like.', sees: 'Thank you. In you go. Sorry.',
  },
];

/** What she says at a rope. {x}: somebody's first name. */
export const SAY = { nine: '“Nine.” Show them the tag.', gave: '“I gave mine away.”', none: '“I haven’t got one.”', borrow: 'Ask {x} for theirs.', parcel: '“Post. There’s one for through here.”', push: 'Put your shoulder to the rope.', leave: '“Never mind.”' };
/** Somebody on the list, lending theirs. By name where it matters, then anybody. */
export const LENDS = {
  odile: 'Have mine. Tuppence. …It’s a joke. I’ve been told I should do more of them.', casimir: 'She may have mine. I can’t tell you how little I enjoy saying it.', fen: 'She’s got mine. I’m busy. Lift it.', quill: 'She can be nine! She used to be nine! I’m only minding it!',
  perrin: 'Seventeen, friend! Last on the List, and first with a favour!', rosamund: 'She’s with the lamps. The lamps go everywhere.', brann: 'She’s carrying it for me. It’s heavy, a number.', ione: 'That’s mine, and I want it back. Don’t bend it.',
  kesh: 'Take mine, my dear. I shan’t be going anywhere quickly.', vesna: 'She’s with me. …You heard.', penwick: 'I’ve a number! At least, I was told so. Do have it.', ulric: 'It is a transfer. I have written “transfer”.',
  any: ['Have mine. I’ve been in already. There’s nothing in there.', 'She’s got my number. I gave it to her. Just now. You saw me.', 'Take it. I only got it out of turn, anyway.'],
};
/** The same, where the Post is on nobody's side and people have begun to help each other in the gaps. */
export const QUIETLY = ['Psst. Here. I’m not using it till four.', 'You dropped this. …You did. Look, it says fourteen. That’s you.', 'It goes round. Hand it on to somebody, when you’re through.'];

export const BELL = {
  hush: ['Hush. It’s gone. Who’s short?', 'That’s the bell. Who’s short?', 'You all heard it. Who’s short?'],
  late: 'We’d a winding at noon. So this is noon. Who’s short?',
  self: 'Put your hand up', point: 'Say that {x} is short',
  own: ['There. Same as anyone.', 'Good. That’s how it’s done. Pass it along.', 'The Post’s short! See? It’s not catching.'], // she was, and said so
  pink: ['You’re pink as a ham. …It’s all right. It’s good practice.', 'You? You ran here. …Have a sip, for the look of it.'], // she wasn't
  asked: '{x}?',
  thanks: { any: ['…I was going to say. I was just choosing the word.', 'How did you know? …I’d got my good side to you.', 'I am. A bit. A good bit.'], elder: ['I was seeing how long it could be left. It’s a thing you learn. It’s not a clever one.'], aristocrat: ['One doesn’t like to… yes. Yes, I am. How extraordinary. I’ve said it.'], youth: ['I wasn’t going to say. Everybody looks! …It’s nice, though. It’s warm.'], outcast: ['I’d have said. In my own time. …Give it here, then.'] },
  nobody: 'Nobody? …Good. That’s good.', somebody: ['…Me. A bit.', 'I’ll say it, then. I’m short.', 'It’s me. It was me yesterday, too.'], pass: ['Here.', 'Have some of mine.', 'Take it. It’s going round.'],
};

export const HOLD = {
  call: { fen: 'You! Hands! Hold this!', quill: 'Can you hold this? It needs somebody with arms!', brann: 'Hold this a minute, would you?', ione: 'You’ve got steady hands. Hold that.', hollis: 'I’m told I’m not to let go of this, and I’ve an itch. Hold it!', kesh: 'Would you hold this, my dear? It’s heavier than it was in my day.', any: 'Post! Two hands! Hold this!' },
  label: 'Hold it', take: 'Give {x} your arm',
  during: [['Higher. …Not that high.', 'That’s it. Don’t breathe.'], ['It’s only got to go round once.', 'Nearly. I say that. It’s sometimes true.'], ['Don’t look at it. It knows when you’re looking.', 'There. No. There.']],
  done: ['Right. You can let go. …You can let go.', 'That’s held. You’ve a gift for standing still.', 'Good. That’s four people’s wind, that is, going where it should.'],
  dropped: ['It’s all right. It was already bent.', 'Mind your feet! …Never mind. It’s been dropped by better.'],
  nobody: 'I’ll use my knee, then.',
  need: { fen: 'You! Take this one’s arm. The cots. Slowly.', quill: 'Can you walk somebody? {x} says it’s nothing. It isn’t.', any: 'Somebody take {x} to the cots! Not me, I’ve got the pipe!' },
  walk: ['It’s only the knee. It’s only both of them.', 'You’re very steady. You’ve done this before.', 'Not so fast. I’m admiring the view.', 'I could have managed. I’d have managed by Thursday.'],
  arrived: ['Here we are. I’d have got here. …I wouldn’t.', 'That’ll do. You’ve an arm like a banister.', 'I’ll sit. You go on. You’ve got places to be, I can always tell.'],
  left: ['Here’s fine. I’ll just… have a look at this wall.', 'You go on. I’ll catch you up. It’s a manner of speaking.'],
};

/** Said to nobody in particular when she comes near, by people she's no friend of; and by people she is. */
export const PASSING = {
  hush: ['…Courier.', 'Talk about the weather.', '…And that’s the whole of what I know about cheese.', 'Later.'],
  chair: ['Sit down. It’s warm. I’ve been on it.', 'Here. Saved you one. I told everybody that it wobbled.', 'Sit. You look like a coat on a hook.', 'That one’s yours. It’s been yours since Tuesday.'],
  sat: ['There. That’s better than talking.', 'Stop as long as you like. Nobody’s counting. …Ulric’s counting.', 'Good, isn’t it? Sitting. I don’t know why we don’t do it more.'],
  limp: ['It comes and goes. It goes when they do.', 'It’s this leg. …It’s this other leg.'],
};

/** Being seen home, by one of the Watch who is glad to have her. */
export const ESCORT = {
  vesna: { out: ['I’ll see you to your door. It’s on my way. It isn’t.', 'Eyes front. We’re not chatting. We’re proceeding.', 'I’ve got you down as a patrol.'], on: ['You walk faster than a watchman. It’s bad for the city. People think something’s happened.', 'It’s quiet. I did that. …It’s very quiet.', 'I used to do this for my mother. She’d hold the lantern. I’d hold her.'], door: ['There. In. Lock it. …Don’t lock it. It’s only that I have to say so.', 'One citizen, delivered. That’s your line, that is.', 'Goodnight, colleague.'], lost: 'Well. You know the way.' },
  rosamund: { out: ['Walk with me? It’s only lamps. They don’t say much.', 'I’m going past yours. I go past everybody’s.', 'There you are. I’d a feeling the corner was empty.'], on: ['That one flickers. I’ve asked it not to.', 'I count them on the way round. Then I count them back.', 'It’s nice, two sets of boots. I never know where to put my feet for one.'], door: ['That’s you. I’ll try the handle after. I’ll try not to rattle it.', 'In you go. I’ll leave this one lit.', 'Night. Mind the second stair.'], lost: 'Mind how you go, then. It’s darker that side.' },
};

/**
 * The ways back. With a side, or with one person: a thing to do, out in the street, where they'll see it was done.
 *   side | k    whose it is            when    (S) => is there anything to be sorry for, besides standing
 *   at          a spot of the campaign label, clip, secs, cost (of her own wind)
 *   note        what one sees           they    what one of them says of it, the next time they talk
 *   told        what somebody says, who isn't one of them
 */
export const BACK = [
  { id: 'step', side: 'watch', at: 'watch:3', label: 'Sweep the Watch House step', clip: 'sweep', secs: 5, note: 'It was clean already. That isn’t what it was for. Somebody has moved a curtain.', they: 'That was our step. …It’s a good job of a step. I’m not saying anything. I’m saying it’s a good job.', told: 'The Watch won’t look at you, will they? They’ll never say. There’s a broom by their step. They can’t abide owing anybody for a clean step.' },
  { id: 'jar', side: 'share', at: 'heart:5', label: 'Put a turn of your own in the jar', clip: 'exchange', secs: 2.4, cost: 0.2, note: 'It goes in without a sound. There’s no slot for a name. By supper everybody knows.', they: 'There was a turn over, in the jar. We’re never over. I’ve not asked who. I’ve just looked at you for a bit.', told: 'You’ve upset the Same Share. Don’t say sorry. They’ll only divide it. There’s a jar by the Heartwell. Put something of yours in it, and go away.' },
  { id: 'wrap', side: 'mend', at: 'mender:5', label: 'Roll the Mender’s bandages', clip: 'wrap', secs: 6, note: 'Eleven, and all the same width. You leave them on the step, in a row, like loaves.', they: 'Somebody’s rolled the bandages. Tightly. I’ve been doing that at two in the morning. …All right.', told: 'Fen’s lot aren’t speaking to you. They haven’t time to be cross, so it must be bad. There’s a basket of bandages on that step. They hate rolling them.' },
  { id: 'candle', k: 'corra', when: (S) => S.corraHome === 'none', at: 'crates:1', label: 'Light a candle in Corra’s tin', clip: 'gather', secs: 2.6, note: 'It’s only a stub. It lights the side of a crate, and a very small piece of wall.', they: 'There was a candle in my tin. Lit. I sat and watched it. I thought, somebody’s sorry, or else somebody’s careless. …Which?', told: 'Corra’s still about. Behind the crates, after dark. You moved them along, didn’t you? I’d leave a light in that tin. I wouldn’t say anything with it.' },
  { id: 'card', k: 'perrin', when: (S) => S.stamp === 'turned', at: 'board:3', label: 'Pin up one of Perrin’s cards', clip: 'inspect', secs: 3, note: '“FALLOW. ANYTHING. ASK.” You pin it dead centre, over the ruled line.', they: 'Somebody’s put my card up. In the middle! Full price position, that. …You turned me in, friend, and then you gave me the best spot on the board. I can’t work you out. I’ve decided to like it.', told: 'Perrin Fallow’s under the line because of you. Never stops talking, and won’t talk to you. There’s a stack of cards by the board that nobody’ll pin up.' },
  { id: 'scrub', k: 'fen', when: (S) => S.ring === 'sold', at: 'mender:3', label: 'Scrub the Mender’s bench', clip: 'polish', secs: 5, note: 'It takes all the soap they’ve got. Under the stains there are other stains, with dates.', they: 'You did the bench. I could eat off that. I have eaten off that. It’s the first time that it’s been a good idea.', told: 'Fen says your name like something they’ve trodden in. Don’t try and explain. Do that bench. It’s out on the step, and it’s been wanting it since the spring.' },
  { id: 'bowls', k: 'nettle', when: (S) => S.crumb === 'cut', at: 'quay:1', label: 'Wash Nettle’s bowls', clip: 'wipe', secs: 5, note: 'Twenty-two bowls. One has a chip. You put it back where it was.', they: 'You’ve washed up. Nobody asks the ones who cut things to wash up. …You kept the chipped one apart. You noticed that, then.', told: 'Nettle’s feeding you with their back turned? That’s as bad as it gets, over there. There’s a stack of bowls on the quay, if you’ve got hands.' },
  { id: 'pencil', k: 'ulric', when: (S) => S.crumb === 'sold' || S.ulric === 'left', at: 'records:4', label: 'Leave Ulric a sharpened pencil', clip: 'filing', secs: 3, note: 'You put it on the ledge, exactly parallel to the edge. It takes three goes.', they: 'Somebody has left me a pencil. HB. It was parallel. I have reopened your column. I’ve headed it “Pending”.', told: 'Ulric walks round the whole plaza so as not to pass you. I’ve timed it. It’s the pencils that are the trouble. That’s the last stub, and nobody’s been told.' },
];
