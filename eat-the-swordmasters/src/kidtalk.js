// Everything the student says, everything said about it, and what it calls things. No DOM. Lines are the same shape as shoretalk.js:
// 'text' it speaks, '*text*' something that happens, { w: 'reed', t } somebody else speaks, { ask: [[label, lines, effect]] } you answer.
// Effects are apply() in kid.js. {who} is somebody by the name everybody uses for them.

// Nobody named it. It is what you said to it first
export const NAMES = ['Elbow', 'Knee', 'Chin', 'Other Elbow', 'Left', 'Shin'];
export const WHO = {
  reed: 'the heron',
  toad: 'the toad',
  abbot: 'the Abbot',
  cook: 'Auntie Salt',
  thread: 'the two who lean',
  puppet: 'Marrow',
  lamp: 'the one with the lamp',
  moth: 'the moth',
  first: 'the one in the chair',
  kid: 'the last one',
};
export const WAYNAME = {
  answer: 'It waits for things, and answers them.',
  slip: 'It is never quite where you left it.',
  quick: 'It likes to get things over with.',
  trick: 'It throws things.',
  hungry: 'It bites.',
  gentle: 'It is careful with people.',
};
// Its own sword, when it finds one. None of them was a sword before
export const SWORDS = {
  lid: { way: 'answer', name: 'A pot lid on a stick', find: ['*It has a pot lid on a stick.*', 'Things hit it and then they stop.', 'It goes: bong.'] },
  bone: { way: 'slip', name: 'Most of a fish', find: ['*It has found the middle of a very long fish.*', 'It weighs nothing. The fish was finished with it.', '*It has asked. There was a short ceremony.*'] },
  saw: { way: 'quick', name: 'The front of a swordfish', find: ['*It has the front of a swordfish.*', 'The back of it swam off.', 'It said it was tired of being asked.'] },
  brolly: { way: 'trick', name: 'An umbrella', find: ['*It has an umbrella.*', 'It has two moods.', '*It shows you both of them, very close to your face.*'] },
  fork: { way: 'hungry', name: 'A fork, a big one', find: ['*It has a fork. It is as tall as you are.*', 'Somebody very large was having dinner.', 'I did not ask if they had finished.'] },
  oar: { way: 'gentle', name: 'An oar', find: ['*It has half of a pair of oars.*', 'It is for pushing off from things.', 'You do not have to hit them. You can just get further away.'] },
}; // prettier-ignore
// what it might call its cut. The last one of each is what happens if you do not help
export const CUTS = {
  answer: ['After You', 'The Second Thought', 'Bong'],
  slip: ['The Other Side', 'Not There', 'Behind You, Sorry'],
  quick: ['Three At Once', 'The Shortcut', 'Now Now Now'],
  trick: ['It Rains', 'Look Up', 'The One With The Umbrella'],
  hungry: ['A Small Bite', 'Seconds', 'Mine'],
  gentle: ['Mind Out', 'The Long Way Round', 'Excuse Me'],
};

// ================================================================ at the edge of the water, asking
export const ARRIVE = {
  // you showed this one the cut, on the stair
  taught: {
    here: 'Somebody has come down the stair',
    lines: [
      '*It is the reedling from the stair. It has stood in the water so long that it has gone blue. It has not noticed.*',
      'I have done it every day. It is still wrong.',
      '*It has brought a stick, a bowl, and nothing else.*',
      'You said a word, when you were showing me. I have been using it as my name.',
    ],
  },
  passed: {
    here: 'Somebody is practising',
    lines: [
      '*A reedling is making the same cut over and over, up to its knees in the sea. The cut is wrong. It has gone quite blue.*',
      '“Elbow,” you say. You had not meant to say it out loud.',
      '*It stops. It looks at every part of itself in turn.*',
      'Is that my name?',
    ],
  },
  // you ate one like it once
  eaten: {
    here: 'Somebody is standing a long way off',
    lines: [
      '*A reedling is making a cut at the edge of the water. You know the cut. Your arm starts to do it too, and you hold it still.*',
      'There was one who used to practise on the stair. I heard that you were the last person to see it.',
      '*It looks at you for some time.*',
      'I thought that you would know how the end of it goes.',
    ],
  },
  ask: ['Show it where your feet go', 'Leave it to its feet'],
  yes: [
    '*You show it where your feet go. This takes a while. You have a lot of feet.*',
    '*When you look up it is dark, and somebody has put a bowl next to your bowl.*',
  ],
  no: ['*It nods, and goes back to it. It does not go away.*'],
  again: ['Four hundred and six.', '*It is not going to ask. It is only going to be here.*'],
};
// the ones after the first. Everybody has told them about it
export const NEXT = {
  seat: ['They say that {old} has a chair up there now, and keeps a spare cushion.', 'They say that you cried. {old} says it was spray.'],
  own: ['They told me about {old}. It went off by itself.', 'I am not going to do that. I do not know the way.'],
  road: ['{old} sent me. There is a card.', '*The card says: STAND STILL AND IT WILL SAY A WORD. DO NOT ARGUE WITH THE WORD.*'],
  school: ['{old} says that I have learned everything it can teach me.', '*Behind you, {old} is nodding far too hard.*'],
  garden: ['{old} said that if I want to grow tomatoes I am in the right place, and if I want the other thing I should ask you.', 'I want the other thing.'],
  eaten: ['I know about {old}.', '*It has brought its own bowl. It puts it down quite far from yours, and then, after a while, a bit nearer.*', 'They said that you did not finish your soup for a month.'],
}; // prettier-ignore
export const NEXTYES = [
  '“{name},” you say.',
  '*It writes this down on its leg.*',
  '*That evening there is a bowl next to your bowl. You move yours over to make room.*',
];

// ================================================================ what is on its mind, one thing a day
// a: ages it can happen in. if: (K, c). fx on an answer goes to apply(). Everything in here happens once in a life
const A = (label, lines, fx) => [label, lines, fx];
export const MOMENTS = [
  // ---------------------------------------- small
  { id: 'bed', a: [0, 0], lines: ['I sleep here.', '*It has dug a hole. The hole is exactly your shape.*', 'It was the only shape I could think of.', { ask: [A('Lie down in it', ['*You fit. It is very pleased. Then it looks at the hole, and at you, and starts to dig another one.*'], { trust: 0.6 }), A('“Where did you sleep before?”', ['Standing up.', 'I thought that was the point of night.'], { w: { answer: 0.1 } })] }] },
  { id: 'feet', a: [0, 0], lines: ['How many of yours are feet?', '*You look. It is a fair question.*', { ask: [A('“All of them.”', ['*It goes quiet, working out how far behind it is.*'], { w: { slip: 0.15 } }), A('“None of them.”', ['*It looks down at its own, one after another, as if they had been lying.*'], { w: { trick: 0.15 } })] }] },
  { id: 'which', a: [0, 0], lines: ['Which one is the elbow?', '*You look it over. It does not have one. Nobody here has one.*', { ask: [A('“It is a way of standing.”', ['I knew that.', 'I was finding out if you did.'], { w: { answer: 0.1 } }), A('“I do not know.”', ['*It nods for quite a long time.*', 'I will keep looking.'], { trust: 0.4 })] }], if: (K) => K.n === 1 },
  { id: 'count', a: [0, 0], lines: ['I did it a thousand times today.', '*You were watching. It was nine.*', 'Nine was the best one.'] },
  { id: 'hungry', a: [0, 0], lines: ['What do you do when you are hungry and there is nobody to fight?', { ask: [A('“Wait.”', ['Wait.', '*It sits down beside you and waits as hard as it can.*'], { w: { gentle: 0.25 } }), A('“There is always somebody.”', ['*It looks along the beach at everybody, one at a time.*', 'Not the one with the soup.'], { w: { hungry: 0.25 } })] }] },
  { id: 'top', a: [0, 1], lines: ['What is at the top?', { ask: [A('“A chair.”', ['Is it comfortable?', '*You think about who was sitting in it.*', '*You say that it did not look comfortable.*'], { trust: 0.2 }), A('“Somebody a bit like me.”', ['Bigger?', '*It is trying to picture this. It has to sit down.*'], { w: { quick: 0.1 } })] }], if: (K, c) => !!((c.led.m || {}).first || {}).ate || !!((c.led.m || {}).first || {}).spared },
  { id: 'heavy', a: [0, 0], lines: ['My sword is too heavy.', '*It is a stick.*', { ask: [A('Break some off the end', ['*It is now a short stick.*', 'FASTER.'], { w: { quick: 0.25 } }), A('“It gets lighter.”', ['When?', '*You pick yours up, to check. It has not, as it happens.*'], { w: { answer: 0.15 } })] }] },
  { id: 'noise', a: [0, 0], lines: ['I have been practising the noise.', 'HA.', '*A gull leaves.*', { ask: [A('Do yours', ['*You do yours. Every gull leaves.*', 'Oh.'], { w: { quick: 0.15 }, trust: 0.3 }), A('“I do not make a noise.”', ['You do. When you land.', 'You go: hup.'], { trust: 0.5 })] }] },
  { id: 'stone', a: [0, 0], lines: ['I got you something.', '*It is a stone. It is wet.*', 'It was better when it was in the water.', { ask: [A('Put it back, together', ['*It is better.*'], { trust: 0.6, w: { gentle: 0.15 } }), A('Eat the stone', ['*You eat the stone.*', '*It is looking at you as if you had just invented stairs.*'], { trust: 0.4, w: { hungry: 0.2 } })] }] },
  { id: 'scab', a: [0, 0], lines: ['I hit myself.', 'With mine. On the back.', '*It turns round to show you. It is not clear how this was done.*', 'I am going to do it to somebody else tomorrow.'] },
  { id: 'asleep', a: [0, 1], lines: ['*It has fallen asleep standing up, in the middle of a cut.*', { ask: [A('Turn it so that it faces the sea', ['*In the morning it tells everybody that it did this by itself.*'], { trust: 0.6 }), A('Finish the cut', ['*You take its arm, and take the cut the rest of the way round, very slowly.*', '*It says “no, lower,” and does not wake up.*'], { trust: 0.6, w: { slip: 0.1 } })] }] },
  // ---------------------------------------- long in the leg
  { id: 'wall', a: [1, 1], lines: ['Do not look at me.', '*It has built a wall. The wall is four stones long and comes up to its knees.*', { ask: [A('Do not look', ['*You look at the sea. After a time a voice behind you says: you can look a bit.*'], { trust: 0.7 }), A('Look', ['*It picks up one of the stones and moves it so that it is between you.*'], { trust: -0.3, mood: 'sulk' })] }] },
  { id: 'tall', a: [1, 1], lines: ['I am taller than you.', '*It is standing on a crab.*', '*The crab has agreed to this.*'] },
  { id: 'unlike', a: [1, 1], lines: ['I do not do it like you any more.', '*It shows you. It is exactly like you.*', { ask: [A('“I can see that.”', ['Good.', 'I was worried that you would not notice.'], { trust: 0.4 }), A('Ask it to show you how', ['No. Lower. No. That is just your one again.', '*You have never been so bad at anything. It is having the best day of its life.*'], { trust: 1, mood: 'proud' })] }] },
  { id: 'whose', a: [1, 2], lines: ['Somebody asked me whose student I was.', { ask: [A('“What did you say?”', ['I said that I was only standing near you.', '*You say that this is usually how it starts.*'], { trust: 0.3 }), A('“Mine.”', ['*It falls over something. There is nothing there.*'], { trust: 1.1 })] }] },
  { id: 'inside', a: [1, 2], lines: ['The ones you ate. Are they still in there?', { ask: [A('“Yes.”', ['Do they know about me?', '*Something in you leans forward a little, to look.*'], { trust: 0.6 }), A('“Some days.”', ['*It thinks about that.*', 'What do they do on the other days?'], { w: { hungry: 0.1 } })] }], if: (K) => Object.keys(K.ate).length > 0 },
  { id: 'nobodyin', a: [1, 2], lines: ['You keep letting them get up again.', '*It is not complaining. It is asking.*', { ask: [A('“They are more use up.”', ['*It goes to watch one of them being up.*', 'She only stood there. It was quite good.'], { w: { gentle: 0.3 } }), A('“I was not hungry.”', ['You are always hungry. You told me.', 'So it was something else.'], { trust: 0.6, w: { gentle: 0.15 } })] }], if: (K) => Object.keys(K.spared).length > 1 && !Object.keys(K.ate).length },
  { id: 'night', a: [1, 1], lines: ['I went up by myself. In the night.', 'Only the first step.', '*There are sandy marks on the first four.*', { ask: [A('“One is plenty.”', ['Yes.', '*It lets out a breath that it has been holding since about midnight.*'], { trust: 0.7 }), A('“What was it like?”', ['High.'], { w: { quick: 0.15 }, pride: 'step' })] }] },
  { id: 'scarf', a: [1, 1], lines: ['*It is wearing something red. It looks a great deal like a strip off the end of yours.*', 'I found it.', { ask: [A('“It suits you.”', ['*It goes redder than the scarf, which is quite something for somebody that colour.*'], { trust: 0.9, pride: 'thread' }), A('Look at the end of your scarf', ['*You both look at it. You both agree that it must have been a crab.*'], { trust: 0.6, pride: 'thread' })] }] },
  { id: 'fine', a: [1, 1], lines: ['I am fine.', '*You had not asked.*', 'You were going to.'] },
  { id: 'boring', a: [1, 1], lines: ['I am bored of the sea.', '*The sea comes in a bit.*', 'I did not mean it.', '*This is not to you.*'] },
  { id: 'eatme', a: [1, 2], lines: ['If I was a master, would you eat me?', { ask: [A('“Are you a master?”', ['Not yet.', '*Neither of you says anything for a bit.*', 'I would want to be cooked.'], { trust: 0.4 }), A('“I would be full.”', ['*It tells everybody that you said you would be full.*'], { trust: 1, w: { gentle: 0.2 } }), A('“Probably.”', ['*It nods.*', 'Good. I would not want to be left till last.'], { trust: 0.5, w: { hungry: 0.25 } })] }] },
  // ---------------------------------------- nearly
  { id: 'know', a: [2, 3], lines: ['I know that it is wrong.', 'I have known for ages.', { ask: [A('“Then why do you do it?”', ['I tried the right one.', 'There was nobody in it.'], { trust: 0.7 }), A('“So is mine.”', ['*It looks at your arm. Then it goes back over everything that you have ever shown it. You can see it doing it.*', '*It gets slowly happier the whole way through.*'], { trust: 1.1, mood: 'proud' })] }] },
  { id: 'without', a: [2, 2], lines: ['I want to go up without you.', { ask: [A('“Go on, then.”', ['*It takes a lunch. It is gone until dark. It comes back with the lunch.*', 'It was very good. I am never doing it again.', 'When can I do it again?'], { trust: 0.9, pride: 'step', w: { quick: 0.2 } }), A('“Not yet.”', ['*It does not argue. That is new. You find that you do not like it.*'], { trust: -0.6 })] }] },
  { id: 'small', a: [2, 3], lines: ['There is a small one on the rocks. It does my cut.', 'It does it wrong.', { ask: [A('“What did you do?”', ['I went past. I said a word.', '*It will not tell you what the word was. It is going to turn out to be somebody’s name.*'], { trust: 0.6, w: { gentle: 0.2 } }), A('“Yours is wrong.”', ['Mine is wrong on PURPOSE.', '*It hears itself. It sits down next to you and does not say anything else until supper.*'], { trust: 0.8 })] }] },
  { id: 'watched', a: [2, 2], lines: ['You drop your left side when you are tired.', 'I have been standing on it. In case.', '*You had thought that it just liked it there.*'] , if: (K) => K.hunts > 1 },
  { id: 'soup', a: [2, 2], lines: ['I made soup.', '*It is seawater. It is warm. It has been stirred.*', { ask: [A('Finish it', ['*You finish it.*', '*Nobody has ever been watched so hard.*'], { trust: 0.8, pride: 'bowl' }), A('Ask for the recipe', ['Sea.', 'Then you wait.'], { trust: 0.5, pride: 'bowl' })] }] },
  { id: 'argue', a: [2, 3], lines: ['I had an argument with it.', '*It means its sword.*', 'We are not speaking.', { ask: [A('“What did it say?”', ['Nothing. That is the whole problem.'], { trust: 0.3 }), A('Take its side', ['*You nod at the sword as if you see its point.*', 'THANK you.', 'No. Wait. Whose side?'], { trust: 0.4, w: { trick: 0.15 } })] }] },
  // ---------------------------------------- grown
  { id: 'kindly', a: [3, 3], lines: ['I used to think that you knew what you were doing.', '*It says this kindly.*', { ask: [A('“So did I.”', ['*You both look at the stair for a while.*'], { trust: 0.8 }), A('“When did you stop?”', ['You held the door for a wave.', 'I thought: oh. It is just somebody.', 'It was a relief.'], { trust: 0.9 })] }] },
  { id: 'steps', a: [3, 3], lines: ['I can hear you coming up the beach now. I know which foot is first.', '*You had not known that there was a first one.*'] },
  { id: 'yours', a: [3, 3], lines: ['Did you have somebody? To show you.', { ask: [A('“They drowned.”', ['Where?', '*You point at yourself.*', '*It thinks about this.*', 'That is quite close to somebody.'], { trust: 1 }), A('“You are looking at them.”', ['*It looks for a long time. It does a small, very correct bow, to somewhere around your middle.*'], { trust: 1 })] }] },
  { id: 'chairs', a: [3, 3], lines: ['There is a gap on the stair. One floor under the top.', 'I am only saying.', '*It has measured it. It has the string in its hand.*'] },
  { id: 'slow', a: [3, 3], lines: ['Do it slowly. I want to see something.', '*You do your cut slowly.*', 'There. That bit. You always look sorry there.', { ask: [A('“I am not.”', ['No. It is only how your face goes.'], { trust: 0.4 }), A('“A bit.”', ['*It nods, and puts it with the other things.*'], { trust: 0.7, w: { gentle: 0.15 } })] }] },
]; // prettier-ignore
// ---- two people who live here, telling it opposite things. It asks you. who: both have to be home
const say = (w, t) => ({ w, t });
export const ROWS = [
  { id: 'row_stand', who: ['reed', 'toad'], lines: [say('reed', 'One leg. Until it stops asking why.'), say('toad', 'I would like to hear it ask. It is a good question. I have had it nineteen years.'), 'I am on one leg.', { ask: [A('“Stay on one leg.”', [say('reed', 'Hm.'), '*It is on one leg all day. In the evening it finds that it cannot remember which.*'], { w: { answer: 0.35 } }), A('“Ask why.”', ['Why?', say('toad', 'Wait there. I may be some time.')], { w: { gentle: 0.35 } }), A('“Fall over and see.”', ['*It falls over. It sees.*'], { w: { slip: 0.35 }, trust: 0.3 })] }] },
  { id: 'row_hit', who: ['abbot', 'cook'], lines: [say('abbot', 'Let it be hit. It is only weather.'), say('cook', 'It is the size of a dumpling. It will be hit when it has eaten.'), 'I have eaten.', say('cook', 'That was a taste.'), { ask: [A('“Let it be hit.”', ['*A wave gets it. It stays up.*', 'I stood in it!', say('abbot', 'It has no hard feelings. The wave, I mean.')], { w: { answer: 0.35 }, heart: 0.5 }), A('“Let it eat.”', ['*It eats for two hours. It is asleep before the bowl is down.*'], { w: { hungry: 0.35 } })] }] },
  { id: 'row_light', who: ['lamp', 'moth'], lines: [say('lamp', 'It should look a little to one side of the light. You see more.'), say('moth', 'It should be IN the light. Chin up. Which of you is the chin?'), 'I am in between.', { ask: [A('“To one side.”', ['*It stands just out of the light. It is quite hard to see. It is delighted.*', 'You cannot see me!'], { w: { slip: 0.35 } }), A('“In the light.”', ['*It stands in the light and does its cut. The moth dabs at her eyes. It is the first time anybody has ever done an encore of a mistake.*'], { w: { trick: 0.35 }, hab: 'show' })] }] },
  { id: 'row_fall', who: ['puppet', 'thread'], lines: [say('puppet', 'I showed it how to fall down! I am the best at it!'), say('thread', 'We showed it how to be caught.'), say('puppet', 'But then you never get to the END of it!'), { ask: [A('“Fall down.”', ['*They fall down together, eleven times. They keep score. The score is eleven each.*'], { w: { slip: 0.3 }, trust: 0.4 }), A('“Be caught.”', ['*It leans. For a moment there are three of them leaning, and nobody is holding anything up.*'], { w: { gentle: 0.35 } })] }] },
  { id: 'row_come', who: ['first', 'reed'], lines: [say('first', 'I would not take it up with you.'), say('reed', 'I would. It has to be cold somewhere.'), say('first', 'I took one up once.'), '*Nobody says anything.*', { ask: [A('“It can come if it asks.”', ['*It is already asking.*'], { trust: 0.8, w: { quick: 0.2 } }), A('“What happened to it?”', [say('first', 'It was very good.'), say('first', 'I was very hungry.')], { w: { gentle: 0.35 } })] }] },
  { id: 'row_first', who: ['cook', 'puppet'], lines: [say('cook', 'You hit it, THEN you say sorry.'), say('puppet', 'I say sorry first! In case I forget!'), 'What if it hits me?', say('cook', 'Then it can say sorry.'), { ask: [A('“Hit first.”', ['HA. Sorry.', say('cook', 'Better. Again. Elbows in. Whatever those are.')], { w: { quick: 0.35 } }), A('“Say sorry first.”', ['Sorry.', '*It has not hit anything. It feels that it could.*'], { w: { gentle: 0.3 } })] }] },
  { id: 'row_wait', who: ['toad', 'abbot'], lines: [say('toad', 'It cuts before it has decided to.'), say('abbot', 'So does the sea.'), say('toad', 'I have ruled against the sea.'), { ask: [A('“Decide first.”', ['*It decides. This takes until supper. Then it cuts, and it is a good one.*'], { w: { answer: 0.35 } }), A('“Be the sea.”', ['*It runs at them both, stops, and goes back. It does this forty times.*'], { w: { quick: 0.35 } })] }] },
  { id: 'row_pretty', who: ['moth', 'reed'], lines: [say('moth', 'A cut should have a beginning, a middle, and a pause in which somebody faints.'), say('reed', 'A cut should be over.'), { ask: [A('“With a pause.”', ['*It cuts, and holds it. Nobody faints. The heron very nearly does.*'], { w: { trick: 0.35 } }), A('“Over.”', ['*It cuts.*', say('moth', 'Was that it?'), say('reed', 'Yes.')], { w: { quick: 0.35 } })] }] },
]; // prettier-ignore

// ================================================================ things it has been waiting to tell you
export const NEWS = {
  age1: {
    lines: [
      '*Something has happened to its legs. There is about twice as much of them as there was yesterday.*',
      'Nothing has happened.',
      '*It goes to walk off. The legs go first, and it has to catch them up.*',
    ],
  },
  age2: {
    lines: ['*It has gone quiet, and then it has stopped being quiet, and it is about your height.*', 'I have been thinking.', '*You wait. That was all of it, for now.*'],
  }, // prettier-ignore
  age3: {
    lines: ['*You walk right past it. You thought that it was somebody.*', 'It is me.', '*You both think about that.*'],
  },
  habit_fall: {
    lines: ['*It walks up to you, stops, and falls flat on its back.*', 'That is how you do it, isn’t it?', '*You say that you do not do it on purpose.*', 'Oh. It looks as if you do.'],
  }, // prettier-ignore
  habit_early: {
    lines: ['*It is holding its sword up in front of its face. It has been doing this since breakfast.*', 'In case.', '*You think about how often you do that.*'],
  }, // prettier-ignore
  habit_empty: {
    lines: ['*It strikes a pose. It holds out one arm. Nothing comes out.*', 'You do this one a lot.'],
  },
  habit_chew: {
    lines: ['*There are bites out of the bench. There are bites out of the sign. It is holding a sandal.*', 'I was finding out what they were.', 'That one was a bench.'],
  }, // prettier-ignore
  habit_sorry: {
    lines: ['*It hits the post, and tells it that it is sorry.*', '*It listens.*', 'The post says it is all right.', '*You never taught it that. You go back over the week, looking for where it got it.*'],
  }, // prettier-ignore
  habit_leave: {
    lines: ['I wanted to tell you something, and it is quite', '*It has walked off.*', '*You are sure that you do not do that.*'],
  },
  habit_show: {
    lines: ['*It cuts, and then turns all the way round for no reason.*', 'That is the best part.', '*You have never done that in your life. You do it a little, to see. Oh.*'],
  }, // prettier-ignore
  habit_limp: {
    lines: ['*It has started to limp.*', '*You ask if it is hurt.*', 'No. It is how you walk home.', '*You had not known that you had a walk for that.*'],
  }, // prettier-ignore
  habit_hat: {
    lines: ['*It is wearing seaweed. It has a shell on. There is a crab, which may be there by choice.*', 'I am wearing everybody.', '*You look down at yourself.*'],
  }, // prettier-ignore
  habit_fast: {
    lines: ['Good morning goodnight.', '*It has done the whole day. It is waiting for you to do yours.*'],
  },
  habit_bare: {
    lines: ['*It has put its sword away and is hitting the post with itself.*', 'You did it!', '*You did. You say that you had a reason. You cannot find it just now.*'],
  }, // prettier-ignore
  habit_wait: {
    lines: ['*It is standing in front of the post, not doing anything.*', 'I am letting it go first.', '*It has been there since yesterday. So has the post.*'],
  }, // prettier-ignore
};
export const ownSword = (s) => [
  'It is not the stick any more.',
  ...SWORDS[s].find,
  '*The stick is standing in the sand by your bed. It thought that you might like it.*',
];
export const nameCut = (style) => {
  const [a, b, c] = CUTS[style];
  return [
    'It ought to be called something. My one.',
    '*It does the cut. It is still wrong. By now you would know it anywhere.*',
    {
      ask: [
        [`“${a}.”`, ['*It says it a few times, under its breath, in different voices.*', 'Yes.'], { cut: a, trust: 0.6 }],
        [`“${b}.”`, [`${b}.`, '*It has gone off to tell it.*'], { cut: b, trust: 0.6 }],
        ['“You name it.”', [`${c}!`, '*It had that one ready.*'], { cut: c, trust: 0.8 }],
      ],
    },
  ];
};
// ================================================================ how it is this morning
export const HOW = {
  gone: [
    ['*There are two bowls out. It looks at them, and puts one of them back.*', 'I was having a lesson today. With {who}.', '*It does not ask you. You would almost rather it did.*'],
    ['*It is sitting where {who} used to sit. It does not turn round.*', 'I am keeping it warm.'],
  ],
  fell: [
    ['I fell over four times.', 'I got up five.', '*You both count this on your arms. It does not come out.*'],
    ['Everything hurts.', 'It is great.'],
  ],
  one: [
    ['I have a bruise. Look. No, that is a spot. Look. There.', '*You say that it is a very good one.*'],
    ['They were aiming at me. On purpose. At ME.'],
  ],
  both: [
    ['We did it at the same time.', 'Did you see that we did it at the same time?', '*You were there. You were half of it.*'],
    ['*It has told everybody. It has told the crab. It did your part and its part, and then the noise.*'],
  ],
  first: [
    ['It came at me, and I went like that.', '*It goes like that. It knocks over a lamp, a stool and a small shrine.*', 'Like that.'],
    ['I have been thinking about it, and I think that was me. That did that.'],
  ],
  came: [
    ['Everybody up there is so angry. Is it something that you said?'],
    ['I walked home behind you.', 'You leave a lot of marks.'],
    ['I was not scared. I was near you, in case you were.'],
  ],
  left: [
    ['It is all right. I was busy.', '*It has moved one stone from one place to another place.*'],
    ['*It has its back to you. It has moved round twice, to keep it there.*'],
  ],
  died: [
    ['They said that you died.', '*You say that you did, a bit.*', 'How many times?', '*You tell it. It goes away and practises for the rest of the day.*'],
    ['What do you do, when you wake up in the same room again?', '*You say that you go in.*', 'That is what I thought.'],
  ],
  lesson: [
    ['Watch. No, watch. Did you see?', '*It is exactly as wrong as it was yesterday, and twice as fast.*'],
    ['I did what you said. Then I did what you did. They are not the same.'],
  ],
  stay: [['This is where I live.', '*It walks round you once, to see how big it is.*']],
}; // prettier-ignore
export const MOODY = {
  glad: [
    '*It looks up. It had saved you a place. The place is the whole beach.*',
    'You are back! I was not waiting. I was facing that way.',
    'Listen. HUP. That was you.',
  ],
  proud: [
    '*It is standing so straight that it has to look at you out of the bottom of its eye.*',
    'I beat the post. It did not say anything. That is how you know.',
  ],
  sulk: ['*It is not sulking. It says so, to the sea.*', '*It shuffles round until it has its back to you.*', 'I am not here.'],
  sore: ['*It gets up in stages.*', 'I am only sitting because the ground is nice.'],
  itchy: ['Are we going? Is it now? What about now?', '*It has worn a groove from here to the stair and back.*'],
  thinking: ['*It has been looking at one wave for some time.*', 'That one has been before.', 'If I stop, do I still know it?'],
};
// by age: for when there is nothing in particular
export const SMALL = [
  [
    'I did it a hundred times. Then I did the first one again, to compare.',
    'I put my sword where you put yours. Now I cannot find either of them.',
    '*It is walking directly behind you. When you stop, it walks into you.*',
    'You have sand on your face. All of it.',
    'What is that? What is that? Is that a fish?',
    'I can hold my breath for as long as I like. I do not like it.',
    'I said good morning to all of your arms. It took so long that it is not morning.',
  ],
  [
    'I know. I KNOW.',
    'You do not have to stand there. You can if you want.',
    'My legs got here before I did.',
    'I am not eating. I am just near the food.',
    '*It sighs. It has been practising that as well.*',
    'You say “hup” in your sleep.',
    'It was like that when I found it.',
  ],
  [
    'I moved the stones for you. You were going to trip on them. You always do.',
    'I have started doing it on the other side as well. It is wrong there too.',
    'I asked the sea for a rematch.',
    'I let the post win one. It was looking down.',
    'If you want the good spot, I am not using it. I am, but I will not be.',
    'I dreamed that I had an elbow. It was awful.',
  ],
  [
    'I ate already. I left you the bigger half.',
    'You are limping on the third one from the left. Sit down.',
    'I went to say something to you this morning, and then I just stood there with you instead.',
    'It is getting late here earlier.',
    '*It does your cut. Then its own. It looks at the gap between them, and it seems to like the gap.*',
  ],
];
// what the way it fights does to its conversation, and the habits it has got from you
export const BYWAY = {
  answer: ['Say something. I will answer it.', '*You throw it a pebble without looking. It has already caught it.*'],
  slip: ['*It is not there. It is on your other side.*', 'I walked round you twice while you were saying that.'],
  quick: ['Done.', '*It has not told you what. It has gone to do another one.*'],
  trick: ['Pick a shell. Not that one.', '*It pulls a small fish out from behind you. The fish is as surprised as anybody.*'],
  hungry: ['Is that anyone’s?', '*It has something in its mouth, and is hoping that you will not ask.*'],
  gentle: [
    'There was a crab upside down. I put it the other way.',
    '*There is a wasp in its bowl. It is waiting for the wasp to finish.*',
  ],
};
export const BYHABIT = {
  fall: ['*It falls over.*', 'Still got it.'],
  early: ['*It parries you saying hello.*'],
  empty: ['*It holds out one arm, dramatically. You both wait.*', 'It is a slow one.'],
  chew: ['*It is chewing on a peg. The tent has begun to lean.*'],
  sorry: ['Sorry.', '*You ask what for.*', 'I have not done it yet.'],
  leave: ['The thing about it is', '*It has gone.*'],
  show: ['*It turns all the way round, and then says good morning.*'],
  limp: ['*It limps over to you, on a different leg from yesterday.*'],
  hat: ['*It is wearing a jellyfish. The jellyfish is asleep.*'],
  fast: ['Hello goodbye.'],
  bare: ['I left my sword at home.', '*This is home.*', 'Then I do not know where it is.'],
  wait: ['*It waits for you to say something. You wait for it to say something. It is a lovely morning.*'],
};
// ================================================================ offering a lesson, and coming along
export const OFFER = {
  show: ['Do some. I will do what you do.', 'Show me one. A new one. Or the same one.'],
  hit: ['Can I hit you?', 'You have to let me. It does not count if you do the thing.'],
  parry: [
    'I am going to hit you, and you are going to stop me. Do not help.',
    'Hit me with that one. No. I hit you. Then you do the bong.',
  ],
  catch: ['You cannot catch me.', 'Bet you cannot.'],
  still: ['I have to stand still today. Will you do it as well?', 'I can do it for ages, if somebody else is.'],
  both: ['What if we both did it at once?', 'I want to try the thing where it is both of us.'],
};
export const LABEL = { go: '“All right.”', come: '“Come up with me today.”', no: '“Later.”' };
export const AGAIN = 'Again! It does not count, but again!';
export const NOTNOW = {
  sulk: ['*It would rather not. It would rather that you asked again, and then it would rather not.*'],
  sore: ['*It tries to get up.*', 'Tomorrow.'],
  new: ['Up THERE?', '*It looks at the stair, and then at its feet.*', 'After I have finished this one.'],
};
// at the foot of the stair. It has got there first
export const STAIR = {
  0: [
    ['*It is on the first step. It has a stick, a lunch, and its eye tight shut.*', 'I am ready.'],
    ['Can I come? I will be so quiet. I will be SO quiet.'],
  ],
  1: [
    ['I was going up anyway.', '*It has been standing here for an hour.*'],
    ['If you are going, I might go. If you are not, I am not.'],
  ],
  2: [
    ['You will want somebody on your left.'],
    ['*It has sharpened something. It holds out your scarf for you, already folded.*', 'Shall we?'],
  ],
  3: [['One more time?', '*It says it as if there were only so many of them.*'], ['I will go behind. You make a better door.']],
};
export const COMEYES = ['*It goes up the first three steps, and comes back to see what is keeping you.*'];
export const COMENO = [
  ['*It says that is fine. It stands there being fine until you cannot see it any more.*'],
  ['*It nods.*', 'I have a lot to do here.'],
  ['*It sits down on the step, facing up.*', 'Tell me about it after. All of it. Even the walking.'],
];
export const PACKED = ['I brought a lunch.', 'I brought string.', 'I told the crab to look after things.', 'Do I need a hat?'];

// ================================================================ in a fight. One or two words, called out
export const SHOUT = {
  now: ['NOW!', 'Together!', 'Your turn!', 'Go go go!'],
  throw: ['THROW ME!', 'Me! Throw me!', 'I am ready! Throw!'],
  both: ['BOTH!', 'HUP!', 'SAME TIME!'],
  hurt: ['ow', 'OW', 'that was rude', 'I meant that'],
  down: ['I am fine!', 'just a minute', 'nobody saw that'],
  up: ['I am up!', 'still here!', 'HUP'],
  out: ['I will watch from here'],
  parry: ['BONG!', 'did you SEE?', 'got it!'],
  slip: ['missed!', 'nope!', 'over here!'],
  saved: ['thank you!', 'I had it!', 'I nearly had it!'],
  guard: ['leave it ALONE', 'get OFF'],
  sorry: ['sorry!', 'so sorry!', 'excuse me!'],
  feed: ['here, have some'],
  clear: ['we did it!', 'was that all of them?', 'I got the last one! Nearly!', '*it looks round for more*'],
};
// the first time it ever does something, in front of you
export const FIRSTS = {
  hit: ['It hit something', 'It is looking to see if you saw'],
  parry: ['It parried that', 'It has stopped to look at its own arm'],
  slip: ['It was not there', 'It is as surprised as they are'],
  down: ['It fell over', 'It will get up. Give it a moment'],
  now: ['It is waiting for you', 'Cut the one it is pointing at'],
  throw: ['It wants to be thrown', 'Dash into it'],
  both: ['Both of you', 'It is never going to stop talking about this'],
  mk: ['They are after it', 'Parry that blow for it, or let it learn'],
};
export const LOST = [
  '*You wake at the edge of the room. It is sitting beside you.*',
  'It has put a stone on your scarf so that you would not blow away.',
];

// ================================================================ a lesson, while it is going on
export const LESSON = {
  show: { name: 'Do some', tip: 'Show it something: cuts, a parry, a dash, an art', end: ['It has it. It has it the wrong way round', 'It is going to do that all night'] },
  hit: { name: 'Let it', tip: 'Let it hit you. Do not parry', end: ['It hit you', 'It has gone to tell everybody'] },
  parry: { name: 'The bong', tip: 'Parry what it does', end: ['Better', 'You will have a mark there tomorrow. So will it'] },
  catch: { name: 'Bet you cannot', tip: 'Catch it. You will have to dash', end: ['Caught', 'It says that it let you'] },
  still: { name: 'Nothing', tip: 'Do not press anything', end: ['Nothing happened', 'It was very good at it'] },
  both: { name: 'At once', tip: 'Cut when it shouts', end: ['At the same time', 'More or less'] },
}; // prettier-ignore
export const INLESSON = {
  show: { cut: ['Like that?', 'Like THAT.', 'And then the end bit!'], dash: ['Whoosh!', '*it has gone too far*'], guard: ['Bong!', 'Like a door!'], tech: ['How does it come OUT?', 'Mine is a slow one'], got: ['I have got it!', 'I have nearly got it!'] },
  hit: { wait: ['You will not do the thing?', 'Ready? I am doing it.', 'This is the big one.'], did: ['I hit you!', 'I hit you AGAIN!', 'Did that hurt? Did it?'], not: ['You did the thing.', 'You said that you would not.', 'It is your arm, isn’t it. It just goes.'] },
  parry: { good: ['Again!', 'Faster!', 'Ooh.'], miss: ['Sorry! I am winning!', 'Was I not supposed to?'], last: ['Two! At once!'] },
  catch: { run: ['Too slow!', 'Over here!', 'Behind the sea!'], got: ['That was a practice one.', 'Again. I was looking at a fish.', 'All right. ALL RIGHT.'] },
  still: { calm: ['...', '*a crab goes by*', '*it is trembling with how still it is being*'], broke: ['You MOVED!', 'I saw that. That was a foot.'] },
  both: { go: ['NOW!', 'NOW! Now!', 'Now now now!'], good: ['BOTH!', 'AGAIN!', 'It fell over TWICE!'], miss: ['That was just you.', 'I went. Did you go?'] },
}; // prettier-ignore
// whoever lives here has opinions, and shouts them from the side
export const SIDE = {
  reed: ['Weight back.', 'Lower. No. That is falling.', 'It leans like you. I had hoped it was catching.'],
  toad: ['Let the record show that it did that on purpose.', 'I will allow it.', 'Mm. No.'],
  abbot: ['Let it hurt a little. It lets the air in.', 'Good morning, small wave.', 'It is only arriving.'],
  cook: ['Has it eaten?', 'You are holding it like a spoon. Good. Hold it like a spoon.', 'Ten more, then soup.'],
  thread: ['We would do it from both sides.', 'It is doing half of it very well.'],
  puppet: ['FALL DOWN! It is the best bit!', 'I taught it that! I did not! I would have!'],
  lamp: ['You are both in your own light.', 'I cannot look. I can, a little.'],
  moth: ['And hold it. And hold it. And weep.', 'More neck!', 'I felt that. In the back row.'],
  first: ['It is quicker than you.', 'Mind its feet. They are new.', 'Do not teach it that one.'],
};

// ================================================================ the last one
export const DUEL = {
  ask: [
    '*It has washed. It has brought both of your bowls down to the water and turned them over.*',
    'I would like to fight you. Properly.',
    'Not the lesson one.',
  ],
  yes: '“Yes.”',
  no: '“Not today.”',
  later: ['All right.', '*It turns one bowl the right way up again.*'],
  again: ['I am still here, if you were wondering.', '*Both bowls are upside down.*'],
  intro: {
    answer: ['You always go first.', 'So. Go.'],
    slip: ['I know where you are going to be.', 'I have lived behind you for years.'],
    quick: ['I am not going to wait for you to be ready.', 'You taught me that. By not being ready.'],
    trick: ['There is one that I have never shown you.', 'You are going to like it so much.'],
    hungry: ['I did not have breakfast.', 'I wanted to be like you.'],
    gentle: ['I do not want to hurt you.', 'I am going to have to try quite hard, though. Sorry.'],
  },
  // you won
  won: {
    text: ['It sits down, all at once, like somebody much smaller.', '“Did you see the third one?” it says. “I nearly had you with the third one.”'],
    low: ['It puts its sword down between you, very straight.', '“I wanted to know if you would do it properly,” it says. “You did it properly.”'],
  },
  // it did
  lost: {
    text: ['You are lying down. That is the sky.', 'It is standing over you. It looks round for somebody to tell, and there is only you.', '“I won,” it says. It sounds as if it is asking.'],
    low: ['You are lying down. It has already put a stone on your scarf.', '“You did not let me,” it says. “Did you? No. You did not let me.”'],
  },
}; // prettier-ignore
export const END = {
  seat: {
    t: 'Tell it about the gap on the stair',
    d: 'It takes a seat, one floor below the top. You will have to get past it.',
    won: ['It looks at the stair for so long that you think it has not heard.', '“I would have to be fought by you,” it says. “Every time.” It is trying not to smile, and it has no idea how.', 'In the morning there is one step more swept than the rest.'],
    lost: ['“There is a gap,” you say, from the ground. “One below the top.”', 'It helps you up. It goes on holding on, a moment after you are up.', '“Do not be nice about it,” it says. “When you come.”'],
  },
  road: {
    t: 'Ask it what is over there',
    d: 'It goes to see. It will write.',
    won: ['You both look along the coast. There is a hill. Neither of you has ever been past the hill.', 'It takes the lunch, and one of the stones, and leaves you the bowl.', 'It turns round eleven times. You know, because you are counting too.'],
    lost: ['“What is behind that hill?” you say.', '“I do not know,” it says, and you both hear it.', 'It leaves before it is light, so as not to have to do the waving. You had been up all night, so as not to miss it.'],
  },
  school: {
    t: 'Tell it that there are four small ones on the rocks',
    d: 'It stays, and they get it instead of you.',
    won: ['“I would not know what to say to them,” it says.', '“Elbow,” you say.', 'By noon there are four of them in a line, wrong in four directions, and it is walking up and down behind them with its sword behind its back, exactly like you do. You had no idea.'],
    lost: ['“They saw,” it says. The rocks are full of eyes.', 'It goes over to explain that it was mostly luck. They all sit down. It has never explained anything before.', 'It is still going when the lamps are lit.'],
  },
  garden: {
    t: 'Ask it what it would like',
    d: 'Nobody has asked it before.',
    won: ['It opens its mouth, and shuts it, and sits down in the sand.', '“I do not think I want to hit anybody,” it says. “I think that I wanted you to watch.”', 'It plants the sword by the fire and ties a tomato to it. It comes up in a week. You are asked to look at it every day, and every day you look.'],
    lost: ['“What would you like?” you ask the sky.', '“I liked it when you were watching,” it says. “I did not like the other part.”', 'It has a stall now. It sells tomatoes to people who have no money, for nothing. It is always worried about the prices.'],
  },
  eaten: {
    t: 'Eat it',
    d: 'It knew that this was one of the answers.',
    won: ['It does not run. It moves its sword out of the way, so that you will not cut yourself.', 'It tastes of practice.', 'That night your arm wakes up and makes a cut by itself. It is wrong. You lie there and let it, until it has finished.'],
    lost: [],
  },
  own: {
    never: ['There is nobody by the fire this morning.', 'It has swept. It has turned both of the bowls the right way up, and left the stick standing where you would see it.', 'There are footprints going to the stair. They stop on the first step for quite some time, and then they go up.'],
  },
}; // prettier-ignore
// what the choice looks like when it is about somebody who wants it
export const WANTED = 'It has been hoping that you would say this.';

// ================================================================ up there. q is a sum() with what became of it
const list = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '');
export function masterWords(q) {
  const own = q.way === 'own',
    first = !q.met,
    ate = q.beat === 2;
  let intro;
  if (own && first) intro = ['You found it, then.', 'I waited for you to ask me. Then I thought: I know the way.'];
  else if (first)
    intro = [`I have swept. Mind the third step, it is loose. I kept it loose.`, 'You said not to be nice. No. I said that.'];
  else if (ate)
    intro = ['You ate me last time.', 'I have had a think about it, and I left an opening. It was here. I have shut it.'];
  else intro = ['You are late. I had soup on.', `Ready? It is ${q.cut}. I have made it worse.`];
  if (q.did && q.did.hit > 1 && !first && !ate) intro = ['You used to stand still and let me.', 'Do not do that. I will know.'];
  const swords = SWORDS[q.sword] || SWORDS.bone;
  return {
    name: q.name,
    epithet: own ? 'Was going to be asked' : `Your student. ${swords.name}`,
    intro,
    down: { answer: 'That was my line. You answered it. That was MINE.', slip: 'I was not there. I was definitely not there. How were you?', quick: 'Again. No. Again. Give me a minute, and then again.', trick: 'You looked up. You always look up. Why did you not look up?', hungry: 'I bit you, though. Look. There. That is me.', gentle: 'Are you all right? You are bleeding on my step. Sit down.' }[q.style] || 'Again?',
    eat: 'It tastes of practice, and of soup, and of every single thing that you ever said to it. Your arm has the cut now. It is wrong. It was always going to be yours.',
    spare: 'It sits down next to you on the top step and passes you half a tomato. “You drop your left side,” it says. You know. It has always been standing there.',
  }; // prettier-ignore
}
export const STAGES = {
  tech: { name: 'The Wrong Cut', desc: 'Cuts behind you, where nobody is, and then in front, where somebody is.' },
  lesson: { name: 'Falling Over Properly', desc: 'After you are hurt, your next cut hits twice as hard.' },
  after: {
    ate: ['You had somebody who knew how you walk, and you ate them.', 'I did that. Sit down. It does not get quieter.'],
    spared: [
      'It came up here first, to tell me that you were on your way.',
      'It said to mind your left side. It asked me quite nicely.',
    ],
  },
};
// ================================================================ afterwards, on the shore
export const PARCEL = {
  road: [
    ['*There is a card. On the front is a hill.*', '*On the back it says: THIS IS THE OTHER SIDE OF THE HILL. IT IS THE SAME. IT IS WONDERFUL.*'],
    ['*There is a card. On the front is a fish, drawn from memory.*', '*On the back it says: I FELL OVER IN FRONT OF A WHOLE TOWN.*'],
    ['*There is a card. It has been rained on.*', '*It says: I MET SOMEBODY WHO HOLDS THEIR SWORD THE RIGHT WAY. I FELT SO SORRY FOR THEM.*'],
    ['*There is a card. It says: I DID NOT THINK OF YOU TODAY. I NOTICED IN THE EVENING.*'],
  ],
  garden: [
    ['*There is a tomato on your step. It has a price on it. The price has been crossed out, and so has the one under it.*'],
    ['*There is a tomato on your step, and a note.*', '*It says: THIS ONE LOOKS LIKE YOU. SORRY.*'],
  ],
  school: [
    ['*Four small ones bring you a shell. They each say one word of a sentence. They have not worked out the order.*'],
    ['*There is a shell on your step. One of them must have been told to leave it there quietly. You heard the whole discussion.*'],
  ],
}; // prettier-ignore
export const OLDSAY = {
  school: {
    name: '{old}, going past people',
    desc: 'It says a word, and they all look down',
    lines: [
      ['That one is yours all over. It fell off the rock before it had got onto it.'],
      ['I tell them that you were strict.', '*You look at it.*', 'They like it.'],
      ['I caught myself holding my sword behind my back. Like you do.', 'You do. You do it when you are pleased with us.'],
      ['One of them asked me when it stops being wrong.', 'I said: ask me when it does.'],
    ],
  },
  garden: {
    name: '{old}, with tomatoes',
    desc: 'It is worried about the prices',
    lines: [
      ['Look at this one.', '*You look at it.*', 'You did not look at it.', '*You look at it.*'],
      ['Somebody gave me money. I ran after them for a mile.'],
      ['I dreamed about the cut last night. It was fine. It was somebody else doing it.'],
      ['It is not a sword. It is what the tomato is tied to.', '*It has oiled it.*'],
    ],
  },
  seat: {
    name: '{old}, on its day off',
    desc: 'It has come down for the soup',
    lines: [
      ['Do not hit me, I am off.', 'You can hit me on Thursday.'],
      ['I have put a cushion on the third step. It is not for you. You could use it.'],
      ['The one above me never comes down. I leave a bowl on the step. In the morning it has moved a little.'],
    ],
  },
};
export const GRAVE = {
  name: 'Two bowls',
  desc: 'One is upside down',
  lines: [['*One of them is upside down. You have not moved it. You go round it, when you sweep.*'], ['*Your arm does the cut. You let it.*']],
}; // prettier-ignore
// what a homecoming says about it, one line
export function came(name, q, K) {
  if (q.both) return `${name} has told everybody about the part where it was both of you. It has told them twice.`;
  if (q.fell >= 4) return `${name} fell over ${q.fell} times. It says that it was three.`;
  if (q.saved) return `You got in the way of something that was meant for ${name}. Neither of you has mentioned it.`;
  if (q.fell) return `${name} fell over, and got up, and would like it known that this was the plan.`;
  return K.age > 1
    ? `${name} walked home on your left side.`
    : `${name} came home on your back. It says that it was tired for you.`;
}

// ================================================================ who says what, and when
const fill = (L, v) =>
  L.map((l) =>
    typeof l === 'string'
      ? l.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')
      : l.ask
        ? { ask: l.ask.map(([a, b, f]) => [a, fill(b, v), f]) }
        : l,
  );
const at = (L, n) => L[((n % L.length) + L.length) % L.length];
const oldName = (K) => (K.past.length ? K.past[K.past.length - 1].name : '');
export function arriveLines(K, c) {
  const v = { old: oldName(K), name: NAMES[(K.n - 1) % NAMES.length] };
  if (K.past.length) {
    const p = K.past[K.past.length - 1];
    return {
      lines: ['*There is a reedling at the edge of the water. It is blue already. It has been here for a while.*', ...fill(NEXT[p.way], v)],
      yes: fill(NEXTYES, v),
    }; // prettier-ignore
  }
  const q = ARRIVE[c.student === 'taught' ? 'taught' : c.student === 'eaten' ? 'eaten' : 'passed'];
  return { lines: q.lines, yes: ARRIVE.yes };
}
// is there something on its mind it has not said? For the mark over its head
export function pending(K, c) {
  if (K.st === 'asking') return !K.said.asked;
  if (K.st !== 'here') return false;
  if (K.mood === 'sulk') return false;
  return K.news.length > 0 || (!!K.why && K.said.how !== c.day) || !!today(K, c);
}
function can(m, K, c) {
  if (K.said[m.id] || (m.if && !m.if(K, c))) return false;
  return m.a ? K.age >= m.a[0] && K.age <= m.a[1] : m.who.every((k) => c.home.includes(k));
}
// one a day. They do not stay long, so what the last one never got round to saying is what this one says first
function today(K, c) {
  if (K.on && K.on.day === c.day) return null;
  const L = MOMENTS.filter((m) => can(m, K, c)),
    R = (c.day + K.n) % 3 === 1 ? ROWS.filter((m) => can(m, K, c)) : [];
  const h = c.day * 5 + K.n * 3 + Math.floor((K.at || 0) * 97), // the same all day, and not the same for everybody
    fresh = (Q) => (Q.some((m) => !(K.told || {})[m.id]) ? Q.filter((m) => !(K.told || {})[m.id]) : Q);
  if (R.length) return fresh(R)[h % fresh(R).length];
  // the ones that are about to be too late come first
  L.sort((a, b) => a.a[1] - b.a[1]);
  const soon = L.filter((m) => m.a[1] === K.age),
    P = fresh(soon.length ? soon : L);
  return P.length ? P[h % P.length] : null;
}
// two people are telling it opposite things today, if they are
export const row = (K, c) => {
  const m = K.st === 'here' && K.mood !== 'sulk' && today(K, c);
  return m && m.who ? m : null;
};
// Talk to it. Marks what was said. Returns { id, lines, end } where end is true if nothing should be asked after it
export function talk(K, c) {
  const v = { who: WHO[K.whom] || 'somebody', old: oldName(K), name: NAMES[(K.n - 1) % NAMES.length] },
    done = (id, lines, end) => ({ id, lines: fill(lines, v), end });
  if (K.mood === 'sulk') {
    const L = K.why && HOW[K.why] && K.said.how !== c.day ? at(HOW[K.why], c.day) : [at(MOODY.sulk, (K.said.sulkN = (K.said.sulkN || 0) + 1))];
    K.said.how = c.day;
    return done('sulk', L, true);
  } // prettier-ignore
  if (K.news.length) {
    const id = K.news.shift();
    K.said[id] = c.day;
    if (id === 'sword') return done(id, ownSword(K.sword || 'bone'), true);
    if (id === 'name') return done(id, nameCut(c.style), true);
    if (id === 'duel') return done(id, DUEL.ask, 'duel');
    if (NEWS[id]) return done(id, NEWS[id].lines, true);
  }
  if (K.why && HOW[K.why] && K.said.how !== c.day) {
    K.said.how = c.day;
    return done('how_' + K.why, at(HOW[K.why], c.day + K.n), false);
  }
  const m = today(K, c);
  if (m) {
    K.on = { day: c.day, id: m.id };
    K.said[m.id] = c.day;
    K.told = { ...(K.told || {}), [m.id]: 1 };
    return done(m.id, m.lines, true);
  }
  if (c.duel) return done('duel', DUEL.again, 'duel');
  const n = (K.said.small = (K.said.small || 0) + 1),
    h = K.hab[n % 2] || K.hab[0];
  if (n % 5 === 3 && h) return done('byhabit', BYHABIT[h], false);
  if (n % 5 === 1 && K.age) return done('byway', BYWAY[c.style], false);
  if (n % 3 === 0) return done('moody', [at(MOODY[K.mood], n / 3)], false);
  return done('small', [at(SMALL[K.age], n + c.day)], false);
}
export const oldLines = (q, day) => fill(at(OLDSAY[q.way].lines, day), { old: q.name });
export const oldWords = (q) => ({ name: OLDSAY[q.way].name.replace('{old}', q.name), desc: OLDSAY[q.way].desc });
export { list };
