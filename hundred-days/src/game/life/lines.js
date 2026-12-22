/**
 * What the plaza says to itself. Overheard, not played: nobody is speaking to the courier and nothing depends on it.
 *
 * TALK    [who, who, when, line, line, line ...]   the two take turns, the first one starting
 * ALONE   [who, when, line]                        muttered, or called across the square
 *   who   a cast key, a trade with a star ('*merchant'), or '*' for anybody. Somebody named beats somebody general.
 *   when  null, or any of: ch [from, to] chapter; day [from, to]; h [from, to]; rain, snow, cold: 1; low: 1 (the wind
 *         is running out); holds: 'policy:list' (campaign.js `holds`); gone: 'kesh' (has stopped); here: 'fen' (hasn't);
 *         doing: 'draughts' (life/activities.js); laugh: 1 (it ends in both of them laughing); hush: 1 (said low)
 */
export const TALK = [
  /* ---------------------------------------- people with something between them */
  ['hollis', 'ulric', null, 'There’s a word for that noise.', '“Noise”.', 'You’re a very lonely man, Ulric.'],
  ['ulric', 'hollis', null, 'Your chapter nine has eleven errors in it.', 'Twelve. I left one in for you to miss.', { l: 1 }],
  ['hollis', 'ulric', { ch: [2, 3] }, 'I could write you into the book. As a footnote.', 'Would I be accurate?', 'You’d be small, and at the bottom.', { l: 1 }],
  ['ulric', 'hollis', { ch: [4, 6] }, 'I have stopped checking your sums.', 'I don’t do sums.', 'No. I’ve been checking them anyway.'],
  ['perrin', 'odile', null, 'Your sign’s spelt wrong.', 'It’s spelt so you’d come over and say so.', 'How much is the polish?', 'More, now.'],
  ['odile', 'perrin', null, 'What are you asking for that coil?', 'What are you asking for yours?', 'Twice what it’s worth.', 'Same. Good morning.'],
  ['perrin', 'odile', { ch: [3, 4] }, 'I’ve gone down to three.', 'I’ve gone down to two and a half.', 'At this rate we’ll be paying them.'],
  ['odile', 'perrin', { ch: [5, 6] }, 'You’re not shouting today.', 'Didn’t like to. It echoes.', 'Shout something at me, then. Go on.'],
  ['kesh', 'dmitri', { doing: 'draughts' }, 'It’s your move.', 'It’s been my move since Tuesday.', 'I know. I’m enjoying it.'],
  ['dmitri', 'kesh', { doing: 'draughts' }, 'Look. A pigeon.', 'I’m not looking at a pigeon.', 'It’s a very good one.', 'Take your hand off my king.', { l: 1 }],
  ['dmitri', 'kesh', { doing: 'draughts', ch: [4, 6] }, 'If I run down, does that count as resigning?', 'It counts as stalling.', { l: 1 }],
  ['kesh', 'dmitri', null, 'Were you humming?', 'I was singing.', 'Then I’m sorry I asked.'],
  ['dmitri', 'kesh', { h: [16, 20] }, 'Same time tomorrow?', 'If I’m spared.', 'You said that yesterday. You were insufferable by noon.'],
  ['fen', 'kesh', null, 'When did you last sit under the Heartwell?', 'When did you?', 'I asked first.', 'I’m eighty-one. I asked first in general.'],
  ['kesh', 'fen', { ch: [3, 6] }, 'Put the key away, Fen.', 'I wasn’t going to.', 'You had your hand in the pocket.'],
  ['quill', 'kesh', null, 'How many was it when you started?', 'How many what?', 'Turns.', 'One. That’s how many it always is when you start.'],
  ['kesh', 'quill', null, 'Did you count the lamps?', 'Twice. There’s one that’s only pretending.', 'Good. Somebody ought to know that.'],
  ['quill', 'fen', null, 'You said ten minutes.', 'I did, didn’t I.', 'It’s been thirty-one. I’m not cross. I’m only telling you the number.'],
  ['fen', 'quill', null, 'What have you had today?', 'Half a turn and a bun.', 'You can’t digest a bun.', 'I know. I had it for the company.', { l: 1 }],
  ['ione', 'brann', null, 'That bench of yours leans.', 'The floor leans. The bench is being loyal.', { l: 1 }],
  ['brann', 'ione', null, 'Pass me the small file.', 'It’s in your apron.', 'The other small file.', 'It’s in your hand, Brann.'],
  ['brann', 'ione', { ch: [3, 6] }, 'You’ve dropped that twice.', 'I’m testing it.', 'Is it passing?', 'It’s doing better than me.'],
  ['ione', 'vesna', null, 'Who’s been at my bell?', 'I give it a wipe on Thursdays.', 'With what? A love letter? I can see my face in it.'],
  ['vesna', 'rosamund', null, 'Anything in the night?', 'A cat. A shutter. Somebody singing on the hill.', 'Any good?', 'No. I stayed for all of it.'],
  ['rosamund', 'vesna', { ch: [3, 6] }, 'Four doors didn’t answer.', 'Which?', 'I’ve written them down. I said goodnight to them anyway.'],
  ['bastien', 'quill', null, 'If you had one day, where’d you go?', 'I’d stay and see who else did.', 'You’re so strange.', 'You asked it like a sum.'],
  ['quill', 'bastien', null, 'There are nine hundred and four cobbles to the lamp.', 'I bet I can do it in forty steps.', 'That isn’t the same question.'],
  ['tamsin', 'bastien', null, 'You run like you’re falling over.', 'I run like I’m winning.', 'That’s what I said.', { l: 1 }],
  ['bastien', 'tamsin', { ch: [4, 6] }, 'I went to the last lamp.', 'And?', 'And I came back. Don’t tell anybody. Tell them I nearly.'],
  ['tamsin', 'perrin', null, 'I told her it was chipped.', 'You told her.', 'She bought two. She said nobody ever tells her.', 'I’m too old to learn this.'],
  ['perrin', 'tamsin', null, 'What do we say when they ask the price?', 'The price?', 'No, no, no.'],
  ['tamsin', 'odile', null, 'You’re a penny out on the felt.', 'I know. I’m waiting to see who tells me.', 'Is there a prize?', 'It was a penny. You’ve just had it.'],
  ['casimir', 'ulric', null, 'How do I seem this morning, Voss?', 'Upright, my lord.', 'Yes. I had it pressed.'],
  ['ulric', 'casimir', { ch: [3, 4] }, 'The figures you wanted.', 'Do I want them?', 'You did when you asked.'],
  ['casimir', 'penwick', null, 'Penwick. You look well.', 'Do I? How extraordinary. So do you.', 'I don’t, you know.', 'No. Nor do I. Isn’t it nice to have it said.'],
  ['penwick', 'casimir', { ch: [2, 5] }, 'You must come to supper.', 'I should like that.', 'Yes. …Well. I must get back.'],
  ['penwick', 'perrin', null, 'I’ll take the lot.', 'You haven’t asked what it is.', 'Is it oil?', 'It’s oil.', 'Then I’ll take the lot.'],
  ['rosamund', 'corra', null, 'You’re up early.', 'I’m up late. You?', 'Same.'],
  ['corra', 'rosamund', { h: [18, 23] }, 'Cold one coming.', 'Side door sticks. You lift it a bit.', 'I didn’t say anything about a door.', 'No. Nor did I.'],
  ['odile', 'corra', null, 'Somebody’s left a tin by your crates.', 'Have they.', 'Careless. I’d use it up before they come back for it.'],
  ['corra', 'penwick', null, 'You’re round the back a lot.', 'Foxes.', 'Must be thirsty, for foxes.'],
  ['lunet', 'odile', null, 'Lift your arm.', 'I’m working.', 'So’s that seam. It’s working its way down to your elbow.'],
  ['bastien', 'lunet', null, 'It was like that when I got up.', 'It was a knee when you got up. Now it’s a window.', { l: 1 }],
  ['lunet', 'bastien', null, 'Stand still.', 'I am.', 'You’re standing still very fast.'],
  ['vesna', 'bastien', null, 'Where are you off to?', 'Nowhere.', 'Nowhere’s that way. You’re heading for the east lamp.'],
  ['bastien', 'vesna', null, 'What’s past the wall?', 'More wall.', 'And past that?', 'Paperwork. For me.'],
  ['dmitri', 'ione', null, 'That shelf you put up.', 'What about it?', 'It’s still up. I just thought you’d like to hear it from me.'],
  ['dmitri', 'hollis', null, 'I’ve another first memory for you.', 'You’ve given me nine.', 'This one’s got a horse in it.', { l: 1 }],
  ['hollis', 'dmitri', null, 'Is any of it true?', 'The horse was brown.', 'That’s not what I asked.', 'It’s what I remember.'],
  ['hollis', 'quill', null, 'If I have ten apples and give you four?', 'Why would you give me four?', 'It’s a sum.', 'It’s a lot of apples, is what it is.'],
  ['fen', 'dmitri', null, 'How’s the hip?', 'It sends its love.', 'It’s been clicking since you crossed the square.', 'That’s it waving.', { l: 1 }],
  ['dmitri', 'fen', { ch: [4, 6] }, 'Tell me straight, Fen.', 'You’re asking once.', 'I know. I’m only asking once.'],
  ['kesh', 'brann', null, 'That third ring.', 'I hear it.', 'I know you do. You’ve been filing the same cog for an hour.'],
  ['brann', 'kesh', { ch: [5, 6] }, 'You ever want to shout at me?', 'When you were fourteen.', 'And now?', 'Now you do it for me.'],
  ['ulric', 'vesna', null, 'Your report was late.', 'By a minute.', 'I was worried for all of it.'],
  ['casimir', 'corra', { ch: [2, 6], h: [8, 19] }, 'Good morning.', 'Is it?', 'I… believe so. I could check.'],
  ['tamsin', 'vesna', null, 'If I carried your lantern, could I come?', 'It’s at two in the morning.', 'I know when it is.', 'Ask me when you’re taller than it.'],
  ['penwick', 'rosamund', { h: [18, 24] }, 'You’re the night one. I hear you cough.', 'I do that so you’ll know it’s only me.', 'Yes. I rather thought so. Thank you.'],
  // the sisters next door
  ['lunet', 'rosamund', { holds: 'sallow:made' }, 'You dropped your boots last night.', 'I always drop my boots.', 'Only the one. I lay there waiting.', { l: 1 }],
  ['rosamund', 'lunet', { holds: 'sallow:made', rain: 1 }, 'You’ve got the umbrella.', 'It’s our umbrella.', 'Budge over, then.'],
  /* ---------------------------------------- trades and strangers */
  ['*merchant', '*aristocrat', { ch: [1, 4] }, 'That one’s a hundred years old, that one.', 'How splendid.', 'Give or take ninety.'],
  ['*merchant', '*', { ch: [1, 3], h: [8, 18] }, 'Squeeze it. Go on. You’ll never feel a gasket like it.', 'I only stopped to do my shoe up.', 'Then you’ll want polish.'],
  ['*', '*merchant', { h: [8, 18] }, 'Is it fresh?', 'It’s a spring.', 'Is it a fresh one?'],
  ['*scholar', '*youth', null, 'And what do we say to a falling barometer?', '“Get out the way”?', 'I’ll allow it.', { l: 1 }],
  ['*soldier', '*youth', null, 'No running round the stools.', 'I was walking.', 'You were walking with both feet off the ground.'],
  ['*elder', '*youth', null, 'When I was your age this was all lamps.', 'It’s still all lamps.', 'Yes. Well. I didn’t say it was a good story.', { l: 1 }],
  ['*youth', '*elder', null, 'Can I hold your stick?', 'If you hold me up as well.', { l: 1 }],
  ['*worker', '*', null, 'Mind your back.', 'What is it?', 'Heavy.'],
  ['*worker', '*worker', { h: [11, 14] }, 'What did you bring?', 'Bread. You?', 'I was hoping you’d brought a lot of bread.'],
  ['*elder', '*', { h: [7, 11] }, 'You look tired.', 'I’ve just been wound.', 'Oh. Then you look well.'],
  ['*youth', '*youth', { ch: [1, 4] }, 'You’re it.', 'I’m not playing.', 'That’s what somebody who was it would say.', { l: 1 }],
  ['*', '*', { h: [7, 10] }, 'Did you sleep?', 'I lay down in the dark for a bit.', 'I’m told that’s how it starts.'],
  ['*', '*', { h: [17, 21] }, 'Are you going in?', 'In a minute.', 'You said that an hour ago.', 'It’s been a nice hour.'],
  ['*', '*', null, 'Was that you or me?', 'What?', 'Clicking.', 'Oh. Both, I think.'],
  /* ---------------------------------------- the weather */
  ['*', '*', { rain: 1 }, 'It’s only a shower.', 'You’ve been saying that since ten.', 'It’s been only a shower since ten.'],
  ['*youth', '*', { rain: 1 }, 'I’m seeing how wet I can get.', 'And?', 'There’s a limit. It’s quite soon.', { l: 1 }],
  ['*merchant', '*', { rain: 1 }, 'Come under. No obligation.', 'What does it cost?', 'You’ve to look at the brushes.'],
  ['*elder', '*', { rain: 1 }, 'That’ll be my hinges by Thursday.', 'You want oil on them.', 'I want a different knee.'],
  ['*', '*', { snow: 1 }, 'Listen.', 'I can’t hear anything.', 'I know. Isn’t it good?'],
  ['*youth', '*', { snow: 1 }, 'I’ve made a person.', 'It’s got no arms.', 'It’s waiting for a delivery.', { l: 1 }],
  ['*elder', '*', { cold: 1 }, 'Put your hands nearer. It won’t bite.', 'It did yesterday.', 'You were wearing mittens. They’re wool.'],
  ['*', '*', { cold: 1, h: [16, 23] }, 'Stand in a bit.', 'I’m all right here.', 'I know. It’s me that’s cold.'],
  /* ---------------------------------------- the first chapters */
  ['*', '*', { day: [1, 5] }, 'It’ll be the needle that’s wrong. Needles stick.', 'And if it isn’t?', 'Then it’ll be the dial.'],
  ['*', '*', { day: [1, 5] }, 'A hundred. It’s a very exact sort of number.', 'I’d have liked “about a hundred”.', 'I’d have liked “don’t worry”.'],
  ['*merchant', '*merchant', { day: [1, 21] }, 'Sold any clocks?', 'Three. They look at the face, and then they look at me.', 'What do you say?', 'I say it’s eight-day movement. And then I wish I hadn’t.'],
  ['*youth', '*', { day: [1, 12] }, 'What happens when it stops?', 'We all have a sit down.', 'Then what?', 'Then nothing. It’s quite a good sit down.'],
  ['*worker', '*', { ch: [2, 2] }, 'They’ve got the Mender’s door open again.', 'Who’s paying?', 'Nobody. That’s what frightens me.'],
  /* ---------------------------------------- fair shares */
  ['*', '*', { ch: [3, 3] }, 'After you.', 'No, no. After you.', 'I’d sooner you went first and it was over with.'],
  ['*', '*', { ch: [3, 5], holds: 'policy:list' }, 'What number are you?', 'I didn’t look.', 'Nor did I. …I’m nineteen.'],
  ['*', '*', { ch: [3, 5], holds: 'policy:shares' }, 'It’s the same for everybody. You can’t say it isn’t fair.', 'I didn’t say it wasn’t fair. I said I was tired.'],
  ['*', '*', { ch: [3, 5], holds: 'policy:need' }, 'I told Fen I was fine.', 'Are you?', 'There was somebody behind me who wasn’t.'],
  ['*elder', '*', { ch: [3, 4] }, 'I gave my turn away.', 'Who to?', 'A big lad. He was crying about it. He’s got my good wishes and my Tuesday.'],
  /* ---------------------------------------- halfway, and the long quiet */
  ['*', '*', { ch: [4, 4] }, 'What are you putting on your lantern?', 'Nothing. I’m just going to watch it go.', 'You could put your name.', 'It knows who I am.'],
  ['*', '*', { ch: [4, 5], holds: 'truth:any' }, 'Forty years. And nobody looked.', 'I looked.', 'Did you?', 'I looked away.'],
  ['*', '*', { ch: [5, 6], low: 1 }, 'You’ve stopped.', 'I’m resting.', 'Say so, next time. Say “I’m resting”.'],
  ['*', '*', { ch: [5, 6] }, 'Whose is that window?', 'It was the Harpers’.', 'They’ve left the plant out.', 'I’ve been doing the plant.'],
  ['*merchant', '*', { ch: [5, 6] }, 'Take it.', 'What do I owe you?', 'Come back and tell me if it’s any good.'],
  ['*', '*', { ch: [5, 6] }, 'I keep nearly telling you something.', 'What?', 'I don’t know. That’s as far as it gets.'],
  ['*youth', '*', { ch: [5, 5] }, 'Is it bedtime?', 'It’s four in the afternoon.', 'Everyone’s gone in.', 'Then we’ve got the place to ourselves.'],
  ['*', '*', { ch: [5, 6], holds: 'turned' }, 'Did you have hold of it?', 'Third handle. You?', 'I was the one who said “heave”.', { l: 1 }],
  /* ---------------------------------------- last post */
  ['*', '*', { ch: [6, 6] }, 'Have you written to anybody?', 'I’ve got as far as “Dear”.', 'That’s the hard one. After that it’s only words.'],
  ['*', '*', { ch: [6, 6] }, 'I always meant to learn the names of the trees.', 'There’s four.', 'I know. I’d no excuse.', { l: 1 }],
  ['*', '*', { ch: [6, 6], h: [15, 22] }, 'Will you stand next to me?', 'When?', 'You know when.', 'I was going to anyway.'],
  ['*', '*', { day: [95, 100] }, 'I’ve cleaned the whole house.', 'What for?', 'I didn’t want to leave it for someone.'],
  /* ---------------------------------------- somebody missing */
  ['quill', 'fen', { gone: 'kesh' }, 'I did the count this morning.', 'How far did you get?', 'I didn’t stop. I’m doing it now. It’s quite quiet if you do it underneath.'],
  ['dmitri', '*', { gone: 'kesh' }, 'Sit there a minute, would you?', 'Do I have to play?', 'No. Just lean over it, and look disappointed in me.'],
  ['odile', '*', { gone: 'perrin' }, 'What would you pay for that?', 'Nothing. I’m not buying.', 'No. Nobody argues properly any more.'],
  ['*', '*', { ch: [4, 6], hush: 1 }, 'They’ve put flowers on the step.', 'Who has?', 'Nobody saw. That’s how you know it was someone.'],
];

export const ALONE = [
  ['odile', { doing: 'hawk' }, 'Polish! Proper polish! You can stop looking and buy it!'], ['odile', { doing: 'hawk', ch: [4, 6] }, 'Oil! Take it! I’m not asking twice, I’ve only got the one voice!'],
  ['perrin', { doing: 'hawk' }, 'Hinges, friends! Hinges! What’s a door without one? A wall!'], ['perrin', { doing: 'hawk' }, 'Sand-timers! They run out, friends, but you can turn them over!'], ['perrin', { doing: 'hawk', ch: [5, 6] }, 'Buttons, friends. …Anybody?'],
  ['*scholar', { doing: 'aloud' }, '“…and the first thing any of us remembers is somebody else’s hand.”'], ['*scholar', { doing: 'aloud' }, '“Chapter four. In which nothing happens, but beautifully.”'], ['hollis', { doing: 'aloud' }, '“I was wound on a wet Tuesday. They said I looked surprised.”'], ['ulric', { doing: 'aloud' }, '“Table nine. Lamps, by street.” …It’s better than it sounds.'],
  ['quill', { doing: 'chalk' }, 'Don’t step there. That’s the sky.'], ['bastien', { doing: 'chalk' }, 'It’s a map. That bit’s guessing.'], ['tamsin', { doing: 'chalk' }, 'It’s only got to last till it rains.'], ['*youth', { doing: 'hop' }, 'Six, seven, eight. That was my line. I was on the line.'], ['*youth', { doing: 'chase' }, 'You can’t catch me on the slabs! Slabs is home!'],
  ['*', { doing: 'feed' }, 'One at a time. You’re not the only pigeon.'], ['dmitri', { doing: 'feed' }, 'You had some yesterday. I know your face.'], ['penwick', { doing: 'feed' }, 'Elspeth named that one. Something Greek. It didn’t suit him.'],
  ['brann', { doing: 'hammer' }, 'There. …No. There.'], ['ione', { doing: 'hammer' }, 'Bit flat. Aren’t we all.'], ['*worker', { doing: 'filing' }, 'Come on, you stubborn little article.'], ['*worker', { doing: 'inspect' }, 'Now who did that to you?'], ['*worker', { doing: 'crates' }, 'Coming through! It’s heavier than I look!'], ['*worker', { doing: 'ladder' }, 'Mind the ends! It’s got two!'], ['*worker', { doing: 'barrow' }, 'Wheel wants oil. So do I.'],
  ['casimir', { doing: 'windClock' }, 'You’re four minutes behind the others. I sympathise.'], ['*', { doing: 'windClock' }, 'There you go. That’s you till Thursday.'], ['*', { doing: 'water' }, 'Don’t look at me like that. You had plenty on Monday.'], ['*', { doing: 'sweep' }, 'Where does it all come from? Nobody’s using anything.'], ['*', { doing: 'shovel' }, 'I’ve done this bit. I did this bit at eight.'],
  ['lunet', { doing: 'darn' }, 'More hole than sock, you are.'], ['*scholar', { doing: 'readSeat' }, 'Ha. “Theoretically.”'], ['*', { doing: 'sketch' }, 'Hold still. Oh. It’s a building. Good.'],
  ['rosamund', { doing: 'doors' }, 'Goodnight, Hall of Records.'], ['rosamund', { doing: 'doors' }, 'Goodnight, whoever’s in.'], ['rosamund', { doing: 'lamps' }, 'Up you come. There. Mind the moths.'], ['rosamund', { doing: 'lamps', ch: [4, 6] }, 'Come on, love. One more night.'],
  ['quill', null, 'Four hundred and eleven. Four hundred and twelve. Oh, no. Was that one a drain?'], ['kesh', { low: 1 }, '…four. Five. And over. …four. Five.'], ['dmitri', { h: [10, 18] }, 'So the bishop says… no. I’ll save it.'], ['vesna', null, 'All quiet. Good. All quiet.'], ['corra', { h: [9, 15] }, 'Sun’s round. Budge up, Corra. Don’t mind if I do.'], ['penwick', { ch: [1, 4] }, 'Two hours. No. An hour and fifty.'], ['casimir', { ch: [3, 6] }, 'Chin up. They’re looking.'], ['ulric', { low: 1 }, 'Carry the one. …To where?'], ['fen', null, 'Knee, elbow, hip, knee. And lunch. Who said lunch?'],
  // people who wait for somebody who has stopped
  ['dmitri', { gone: 'kesh' }, 'Your move, Kesh. …Take your time.'], ['odile', { gone: 'perrin' }, 'Penny off. Penny off, you old fraud. Nothing? All right.'], ['perrin', { gone: 'odile' }, 'I’ve put the price up, Odile. You’d hate it.'], ['ulric', { gone: 'hollis' }, 'The comma was in the right place. I looked it up.'], ['hollis', { gone: 'ulric' }, 'I’d thought of a very good answer, too.'], ['vesna', { gone: 'rosamund' }, 'I’ve done your street. It’s quiet. You’d have liked it.'], ['lunet', { gone: 'rosamund' }, 'I listened for the second boot.'], ['quill', { gone: 'bastien' }, 'I brought the pencil. It’s sharpened and everything.'], ['corra', { gone: 'rosamund' }, 'I’ve left the candle. In case.'], ['brann', { gone: 'ione' }, 'Bench is level. I checked it with your level.'],
];

/** Called to the courier by people who like her, as she goes by. Three, then five, then seven trust. */
export const HAIL = {
  3: ['Courier.', 'Ilse.', 'Still going, then?', 'Mind how you go.', 'There she is.'],
  5: ['Morning, Ilse!', 'Don’t run, it’s only post!', 'You’ve got chalk on your sleeve.', 'I was just talking about you. Nicely.', 'Sit down some time!'],
  7: ['There you are. Good.', 'Ilse! …Nothing. Just Ilse.', 'I saved you a seat. It’s that one. Any of them.', 'You’re doing too much. Carry on.'],
};
/** Two at an arm's length: somebody has stopped for breath and somebody has come over. */
export const STEADY = [['Got you.', 'I’m only resting.'], ['Lean on that.', 'It’s an arm.', 'It’s a good one. Lean on it.'], ['There’s no hurry.', 'That’s what I’m worried about.'], ['With me. One, two.', 'I know how to walk.', 'I know. It’s me that’s forgotten.'], ['Shall I fetch Fen?', 'You’ll fetch nobody. Give me your elbow.']];
export const FALLEN = [['Somebody’s down!'], ['Get their head up. No, gently.'], ['Has anybody got a turn to spare?'], ['Stay with us. The Watch is coming. Somebody’s coming.']];
