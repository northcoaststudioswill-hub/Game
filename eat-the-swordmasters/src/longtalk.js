// What the people on the shore say once you have known them a while: longer arcs, things they have noticed about your record,
// what becomes of the things you bring them, and more of what happens between them. The same line format as shoretalk.js.
// Words only. growth.js decides who says what, and when.
const W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const num = (n) => W[n] ?? String(n);
export const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : num(n) + ' times');
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- arcs. In order, one at a time, after everything in TALK.steps
export const ARC = {
  reed: [
    [
      'I had another one, before yours. She went up the stair with a whistle and did not come down.',
      'She was afraid of a door. I told her it was only a door.',
      'I should have asked which.',
    ],
    ['I have been trying the other foot. In the evenings.', 'It is an entirely different opinion about the ground.'],
    [
      '*She has drawn a door in the wet sand. It has a handle and everything.*',
      'I am looking at it.',
      '*You look at it with her.*',
      'Yes. I see what she meant.',
    ],
    ['I went through it.', '*The door in the sand has one long footprint on the far side.*', 'It was only a door. But it was one.'],
    [
      'If you find a small thing on that stair, making a cut, and it is getting it wrong.',
      'Tell it that it is getting it wrong nicely.',
      'I did not know you could say that. I heard the cook say it to a loaf.',
    ],
    ['I sat down yesterday.', '*You do not know what to do with your face.*', 'Do not tell the toad.'],
  ],
  abbot: [
    [
      'The shrimp has seven friends now. They hold a sort of service in there.',
      'I am not invited, as such. I am the building.',
    ],
    ['They sing the second part.', 'All those years I had only ever known the first part. I thought it was a sad hymn.'],
    [
      'I asked them to keep it down, on account of my sleeping.',
      'They stopped at once. It was dreadful. I lay there all night with nobody in me.',
      'I have apologised. I am getting very quick at it.',
    ],
    ['One of them has died. It was quite old, for a shrimp. It was three.', 'I had not done a small funeral before. You stand much closer.'],
    [
      'I had a dream that the crack closed up.',
      '*He puts his hand to it, and leaves it there.*',
      'I woke up and felt for it before I had my eyes open.',
    ],
    ['The baker is coming to visit. The one who spilled the oil.', 'I have told the shrimps to be themselves.'],
  ],
  cook: [
    [
      'I am writing down everybody else as well. Not how to cook them. What they like.',
      'The heron likes to be asked twice. That is the whole of her page.',
    ],
    ['Your page is still blank.', 'I have put: eats anything. Then I crossed it out, because it is not the same as liking.'],
    [
      'Taste that.',
      '*It is warm, and there is something in it from very far down, that you had forgotten you knew the name of.*',
      'I asked the big one. It took all night to remember what grew there.',
      'So. That is what you like. I will write that.',
    ],
    ['I burned one.', '*You both look at it.*', 'I was listening to somebody tell a story. I have never done that before. Eat round it.'],
    [
      'They want to make dinner for me. All of them. Together.',
      'I have said yes. I have gone for a walk, so as not to see.',
      '*She has gone about nine feet. She has her back to it. Both her hands are shaking.*',
    ],
    ['I tore out page one. The thigh, and so on.', 'You can have it, if you like. It is a good recipe. It is only that I am using it.'],
  ],
  thread: [
    ['We are having a quarrel.', '2:We have never had one.', 'It is about a cup.', '2:It is not about the cup.'],
    [
      '*They are facing opposite ways. This one is holding both ends of the cloth.*',
      'She is not looking at me. She knows that I know that she is not looking at me.',
      'How long do these go on for?',
    ],
    [
      '2:It was that she finishes my',
      '*You wait. The other one waits. It is visibly very difficult for her.*',
      '2:sentences.',
      'I did not.',
      '2:No. You did not.',
    ],
    ['We have two cups now.', '2:I still drink out of hers.', 'I know. It is different. I get to mind.'],
    [
      '2:I got lost on purpose. I went round the rocks where the string does not go.',
      'I sat here and I was only me, the entire afternoon.',
      '2:How was it?',
      'I did not know what to do with the quiet. I sang. I have no idea what I sing like. Do not tell me.',
    ],
    ['Somebody asked if we were sisters.', '2:We had to think about it.', 'We said yes.', '2:It is so much better than what we were.'],
  ],
  puppet: [
    ['I have a job! I am the NIGHT WATCH!', 'I watch the night! It is still THERE!'],
    [
      '2:He was frightened, dear. Last night. Something splashed.',
      '2:He did not call me. He went and stood in front of the tents with his arms out until it got light.',
      'It was a FISH!',
      '2:Yes, dear. But he did not know that.',
    ],
    ['2:I have taken up knitting. It is mostly holding on to a string and seeing what happens.', '2:I am told I have a gift.'],
    [
      'I made a friend! It is made of wood! It is a PLANK!',
      'It does not say very much but it is a very good LISTENER!',
      '2:He has given it one of his bows, dear.',
    ],
    [
      '*He is standing at the bottom of the stair, looking up.*',
      'It goes really HIGH!',
      'I was at the top of that! And I never looked, because somebody was holding my head!',
      '*Above him, a hand folds itself up very small.*',
    ],
    ['2:He held my finger today. To cross the wet bit.', '2:He did not need to, dear. He just put it there.'],
  ],
  lamp: [
    ['I told the shrimp that I am not the moon.', 'It said it knew. It said it had not liked to say anything.'],
    ['There was a real moon last night, while I was lit.', 'I thought I would mind.', 'It is so far away. I do not think it can see anybody at all.'],
    [
      'I went under. Only for a moment. I wanted to see it from where you were.',
      '*Their hem is wet to the knee, if there is a knee.*',
      'Somebody up here had left a light on. I nearly cried. Then I remembered it was mine.',
    ],
    ['Someone asked me to hold their hands while they told me a thing. I had to put the lantern down to do it.', 'It stayed lit. On its own. I kept looking.'],
    [
      'I have been asleep.',
      'I never have been, before. I thought something would happen if I did.',
      'Something did. Somebody had put a blanket on me.',
    ],
    ['I left the light off this evening by mistake.', 'Everybody came home anyway.'],
  ],
  first: [
    ['I asked them. The nine. I asked if there was anything they wanted.', 'One said: a window. I have been sitting facing this way ever since.'],
    [
      'The one who knew birds says that is a petrel.',
      'I said: thank you. She did not say anything for a bit.',
      'I do not think I had said it before.',
    ],
    ['One of them wants to go home. He is from a town with a bridge.', 'I am going to walk him there. When I can. I do not know how to do the last part of it.'],
    [
      'There was one I could never get to say anything. Forty years.',
      'The small wooden one fell over today, and I heard somebody in me laugh.',
      'It was him.',
    ],
    ['They have voted. In there. They would like it if I stopped calling them the nine.', 'I have been learning the names. I am on four.'],
    [
      'I know all of them now. Would you like to hear?',
      '*It says nine names, slowly, facing the water. It gets one of them wrong, and stops, and says it again.*',
      'There. That is who I am.',
    ],
  ],
  toad: [
    ['I am going to call your case.', '*You stand up straight.*', 'I said that I am going to.'],
    [
      'The first witness is a crab. It saw everything. It has asked to go sideways.',
      'I have allowed it. We are now on a different matter entirely.',
    ],
    ['Your matter has been adjourned.', 'It is not that I have lost it. I am sitting on it.', '*He is, in fact, sitting on it.*'],
    [
      'The fly came back.',
      '*It is on the other nostril.*',
      'I had assumed that it went because it had won. It says it only went to tell its mother.',
    ],
    [
      'I have reviewed the evidence. You have eaten a number of people, and you are always sorry, and you always come and tell us.',
      'I looked for a law about that. There is not one.',
      'I will have to make one. Sit down. This part really is slow.',
    ],
    ['I find for the shrimp.', '*You ask what the shrimp has to do with it.*', 'Nobody has ever found for a shrimp. Look at it.'],
  ],
  moth: [
    [
      'I am putting on a play. It is about a stair.',
      'Nobody climbs it. They all just live there and have opinions about the banister.',
    ],
    ['The toad has agreed to be the mountain.', 'I did not have a mountain in it. I have written one.'],
    [
      'Opening night was last night. Were you there? No. Good.',
      'I forgot everything. I stood there. And someone in the front said, take your time, dear.',
      'So I took it. It was mine, apparently. It had been the whole while.',
    ],
    ['I have had a notice. It is one word. The heron wrote it.', '“Standing.”', 'I cannot tell you. I have been up since four.'],
    [
      'They asked me who I am playing, in the evenings, when I bring the cups back.',
      'I said: nobody.',
      '*She holds the pose for a moment. Then she notices that there is no pose.*',
      'It has a very long run, that one.',
    ],
    ['I was somebody else’s understudy for so long that I never thought to have one.', 'The puppet has asked. He knows all my falls.'],
  ],
}; // prettier-ignore

// ---------------------------------------------------------------- what they have noticed about you. c.all(key) is everything you have ever done
export const REC = {
  reed: [
    { id: 'parry', if: (c) => c.all('parry') >= 120, say: (c) => [`${c.all('parry')} parries. I have been keeping count on the leg.`, 'It is a long leg. We are not at the knee.'] },
    { id: 'streak', if: (c) => c.all('streak') >= 7, say: (c) => [`${cap(num(c.all('streak')))} in a row, was it. Your best.`, 'You came down that night and stood differently. You have stopped now. Start again.'] },
    { id: 'heavy', if: (c) => c.all('cut') + c.all('heavy') >= 900, say: (c) => [`You have swung that thing ${c.all('cut') + c.all('heavy')} times, and that is only the ones that landed.`, 'I liked the one on Tuesday.'] },
  ],
  abbot: [
    { id: 'died', if: (c) => c.all('died') >= 6, say: (c) => [`You have been carried down that stair ${times(c.all('died'))}.`, 'I have asked them to do something about the corners.'] },
    { id: 'spared', if: (c) => c.kept >= 8, say: (c) => [`${cap(num(c.kept))} times you have stood over one of us and then not.`, 'Nobody gets a plate on the wall for that. I looked. I may put one up.'] },
    { id: 'hurt', if: (c) => c.all('hurt') >= 1500, say: () => ['You have been hit a great deal. I worked it out. It would have finished a church.', 'And here you are, asking if anybody wants anything carried.'] },
  ],
  cook: [
    { id: 'eat', if: (c) => c.all('eat') >= 50, say: (c) => [`${c.all('eat')} mouthfuls you have had on that stair. I did it on the back of an onion.`, 'And not one of them with a vegetable.'] },
    { id: 'hunts', if: (c) => c.g.n >= 10, say: (c) => [`You have been up there ${times(c.g.n)}. I have kept something warm every time.`, 'I am not counting it at you. I just know how many lids that is.'] },
    { id: 'pool', if: (c) => c.all('door_pool') >= 4, say: () => ['You stop at the pools. Good.', 'I tell everybody: have a lie down half way. Nobody listens. Then you do it, without being told, and never said.'] },
  ],
  thread: [
    { id: 'slip', if: (c) => c.all('slip') >= 40, say: (c) => [`You have gone through ${c.all('slip')} things without touching the sides.`, '2:We counted separately. We got the same.', 'We were so pleased. Then we were a bit worried.'] },
    { id: 'break', if: (c) => c.all('break') >= 40, say: (c) => [`${c.all('break')} people have lost their footing in front of you.`, '2:I know how that feels. It feels like the floor being surprised.'] },
  ],
  puppet: [
    { id: 'died', if: (c) => c.all('died') >= 8, say: (c) => [`You have fallen down ${times(c.all('died'))}! I have done FOUR HUNDRED AND SIX!`, 'You are catching UP!', '2:He is doing extra, dear. So that you will not.'] },
    { id: 'hunts', if: (c) => c.g.n >= 8, say: (c) => [`You went up the stair ${times(c.g.n)} and you came back ${times(c.g.n)}!`, 'That is ALL of them!'] },
  ],
  lamp: [
    { id: 'won', if: (c) => c.all('won') >= 2, say: (c) => [`I have seen you at the top ${times(c.all('won'))} now.`, 'You always do the same thing. You look down first, to see if there is a light.'] },
    { id: 'floor', if: (c) => c.all('floor') >= 4 && !c.all('won'), say: () => ['You have got as far as my floor. I saw you, going past the window.', 'There is only one more. I did not want to say it while you were tired.'] },
    { id: 'dry', if: (c) => c.all('feat_dry') >= 10, say: (c) => [`There have been ${num(c.all('feat_dry'))} rooms now where nothing touched you at all.`, 'You looked so far away in all of them. It was nice when you came out.'] },
  ],
  first: [
    { id: 'ate', if: (c) => c.fed >= 9, say: (c) => [`${cap(num(c.fed))} masters, you have had. I had nine.`, 'I am not competing. I am telling you what the number does.', 'It does not do anything.'] },
    { id: 'kill', if: (c) => c.all('kill') >= 300, say: (c) => [`${c.all('kill')}. That is how many have gone down in front of you.`, 'I stopped counting at forty. I should have gone on. Somebody ought to.'] },
  ],
  toad: [
    { id: 'hunts', if: (c) => c.g.n >= 7, say: (c) => [`This is the ${c.g.n > 12 ? c.g.n + 'th' : ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][c.g.n]} time you have gone up and come back.`, 'I had it down as one long visit.'] },
    { id: 'skit', if: (c) => c.all('kill_skit') >= 60, say: (c) => [`${c.all('kill_skit')} reedlings. They have brought a case. All of them at once.`, 'I have told them it will take a while. They have brought sandwiches.'] },
  ],
  moth: [
    { id: 'died', if: (c) => c.all('died') >= 7, say: (c) => [`I have seen you die ${times(c.all('died'))}, darling. The third was the best.`, 'You are getting neater. Do not get too neat.'] },
    { id: 'tech', if: (c) => c.all('tech') >= 60, say: (c) => [`${c.all('tech')} arts! I have written every one of them down, with the lighting.`, 'You have a favourite. I will not say which. It knows.'] },
  ],
}; // prettier-ignore

// ---------------------------------------------------------------- the things you find. They ask, you answer, and it is remembered
// keep: what they say if you would rather not. Nobody minds. They will ask once more, another day
const give = (q, yes, keep, id) => ({
  ask: [
    [q, yes, 'gave_' + id],
    ['Keep it', keep, 'kept_' + id],
  ],
});
export const GIVE = {
  whistle: [
    'What is that? On the plank.',
    '*It is the whistle. She has gone completely still, and she was already still.*',
    give(
      'Give it to her',
      ['*She breathes in. It makes a horrible noise.*', 'Yes.', '*She does it again. She does it until it gets dark.*'],
      ['No. You are right.', 'It belongs to whoever finds it. That is how I came by all of them.'],
      'whistle',
    ),
  ],
  summons: [
    'I believe that you have something of mine. Or I have something of yours.',
    give(
      'Hand him the summons',
      ['Ah.', '*He reads it. The tide goes out.*', 'You are eleven years late. I was going to be cross, but I have only just got here myself.'],
      ['Quite right. You have not been served until I have it.', 'Neither of us saw anything.'],
      'summons',
    ),
  ],
  stool: [
    'That stool. Somebody sat by me on it, for a whole summer. They were waiting for me to say something.',
    give(
      'Set it down beside him',
      ['*He looks at the empty stool for a long time.*', 'I would like you to stay.', '*He is not talking to you. But you stay.*'],
      ['No. Let it stand out there a while longer.', 'I am nearly ready.'],
      'stool',
    ),
  ],
  oil: [
    'Is that an oil can?',
    '*He has gone a bad colour, for a shell.*',
    give(
      'Give it to him',
      ['I said it was the good oil. It was not. I had put the good oil somewhere safe.', 'I never did find it. I shouted at him for spilling the other kind.', '*He keeps it on top of the stones, where he can see it.*'],
      ['Yes. Best not. I would only polish it.'],
      'oil',
    ),
  ],
  ladle: [
    'Where did you get that ladle?',
    give(
      'Give it back',
      ['That bite is mine. I was six.', 'Nobody had told me you were allowed to wait.', '*She hangs it at the front, in front of the good ones.*'],
      ['Suit yourself. It drips.'],
      'ladle',
    ),
  ],
  kettle: [
    'That is a kettle. What are you doing with a kettle? You have been wet your whole life.',
    give(
      'Let her have it',
      ['*It has already boiled. She had not put it on the fire yet.*', 'Oh, I like you,', '*she says, and you are almost sure that she means the kettle.*'],
      ['Then at least put the lid on. It is staring.'],
      'kettle',
    ),
  ],
  comb: [
    'There is a comb with two handles.',
    '2:We had one. We lost it on the ninth day.',
    give(
      'Give it to them',
      ['*They each take a handle. Neither of them pulls.*', '2:We used to do this so that we would not have to look at each other.', 'Now we could just say something.', '2:Hello.', 'Hello.'],
      ['No, you keep it.', '2:We are practising having our own hair.'],
      'comb',
    ),
  ],
  glove: [
    '2:Is that my glove, dear? I had the pair, for the big shows.',
    give(
      'Hold it up',
      ['2:Look at that finger. That is where he sat. Four thousand nights.', 'What is it? Is it a TENT?', '2:Yes, dear.', '*He sleeps in it. It is a perfectly good tent.*'],
      ['2:Quite right, dear. I would only put it on.'],
      'glove',
    ),
  ],
  stub: [
    'That candle. May I look?',
    give(
      'Give it to them',
      ['I lit that one. It was the first one I ever did.', 'Someone blew it out so that I could sleep. I had forgotten that. I thought it just went out.', '*They do not light it.*'],
      ['No, of course. It has done its bit.'],
      'stub',
    ),
  ],
  spoon: [
    'Is that the spoon?',
    '*It is the spoon.*',
    give(
      'Give it back',
      ['I heard it land. I thought: well, that is somebody who will never like me.', '*They have both hands round it.*', 'You brought it all the way up.'],
      ['Yes. It is yours. It is the least I could do. I mean that it is the least I did.'],
      'spoon',
    ),
  ],
  sandal: [
    'Oh! That is the left one!',
    'I have been leaving a light on for somebody so they could look for that. Every night.',
    give(
      'Give it to them',
      ['*They set it down under the lamp, very straight. In the morning it is gone, and there is a pear.*', 'I never saw who. I had shut my eyes, to be polite.'],
      ['Then I will go on leaving the light on.', 'To be honest, I had got to like it.'],
      'sandal',
    ),
  ],
  programme: [
    'Let me see that. Let me see that. Is that MY programme?',
    give(
      'Give it to her',
      ['*She reads down the list. She stops at the gap.*', 'I left that one open. I was going to put my own name, and then I did not know how to say it.', '*You find a pencil. You wait. It takes her most of the evening, and it is three letters long.*'],
      ['No, no. Keep it. One should have one fan.'],
      'programme',
    ),
  ],
  cushion: [
    'You have the cushion.',
    'I had wondered. For forty years I had thought the chair was meant to be like that.',
    give(
      'Give it the cushion',
      ['*It sits. It shifts about. It gets up.*', 'No. It was not the cushion either.', '*It gives it to the small wooden one, who falls on it, and is delighted.*'],
      ['Yes. I am trying not to sit.'],
      'cushion',
    ),
  ],
  tooth: [
    'That is one of mine. From before.',
    'I had small ones first. So did you. Yours will be down there somewhere.',
    give(
      'Give it back',
      ['Look at that. What could you even eat, with that?', '*It holds the tooth in the flat of one arm, so as not to close on it.*', 'I must have been so hungry.'],
      ['Keep it. It has never hurt anybody. I would like there to be one that has not.'],
      'tooth',
    ),
  ],
}; // prettier-ignore

// how you set out, noticed by whoever would. Once each
export const OUT = {
  shrimp: {
    abbot: [
      'That was one of mine. Up there, in front of you.',
      'It came back and told the others that it had been hit by a Barnacle. They have given it a feast day.',
    ],
    puppet: [
      'There was a SHRIMP! And it went in FRONT!',
      '2:He has asked if he could be the shrimp, dear. I have said: we will see.',
    ],
    cook: ['It eats first, does it? The little one?', 'Good. Somebody up there has manners.'],
  },
  meal: {
    first: [
      'You went up on one of them. Just the one, and nothing else in you.',
      'I know that way of going. It is very quiet, and then it is very quick.',
    ],
    cook: ['You went up those stairs on yesterday’s dinner.', 'I am not angry. I am getting a pan.'],
  },
  walked: {
    reed: ['I walked you as far as the step. I did not say anything.', 'I was going to say something. It was about your elbow.'],
    lamp: [
      'Somebody walked you to the bottom of the stair. I kept the light on the both of you.',
      'And then I kept it on the one coming back. That is the one people forget.',
    ],
    thread: [
      'One of us was going to walk you there, and the other was going to stay.',
      '2:We could not decide who was going to be sad. So we both came.',
    ],
  },
  window: {
    toad: [
      'You went in by the window.',
      'There is a door.',
      '*He thinks about it.*',
      'There is no law that says so. I will look into why not.',
    ],
    lamp: ['You came past my window, going the other way. In through the one below.', 'I waved. You were upside down.'],
  },
  planted: {
    reed: [
      'You did not jump. Not once, all the way up.',
      '*She looks at all of your feet, one after another, as if meeting them.*',
      'Good evening.',
    ],
    toad: ['You stood still and let it come to you. All of it.', 'I have never felt so well represented.'],
  },
  loose: {
    thread: [
      'You went up with your hands empty. You just were not there.',
      '2:We left a gap for you at supper. As a sort of tribute.',
    ],
    puppet: ['NO clangs! None! From ANYBODY!', '2:I aged, dear. I did not know that hands could.'],
  },
  starving: {
    first: [
      'You went up hungry on purpose.',
      'I could hear it from here. I went and stood in the water until it stopped.',
      'Did it stop?',
    ],
    cook: [
      'You let yourself get into that state, and then you ran up a stair.',
      'There is a bowl. There is another bowl behind the bowl.',
    ],
  },
  loud: {
    moth: [
      'You SANG. All the way up. I heard you from the wings.',
      'It was not good, darling. It was enormous. They came from everywhere.',
    ],
    abbot: ['I heard you go up. It was the hymn.', 'You had the words wrong. I liked yours. Nobody dies in the third verse.'],
  },
};
// the last hunt, brought up by somebody who has run out of things that they meant to say
// l: { ate, spared, by, floor, how, way, falls, eat, streak, dry }
const FLOOR = ['the reeds', 'the abbey', 'the weir', 'the lantern floor', 'the very top'];
const WHO = {
  skit: 'a Reedling',
  spear: 'a Stilt',
  jelly: 'a Lampling',
  shell: 'a Barnacle',
  eel: 'a Ribbon',
  bell: 'a Toller',
  clam: 'a Snapper',
  urchin: 'a Burr',
  nurse: 'a Midwife',
  huff: 'a Huff',
  angler: 'an Angler',
  pell: 'Pell',
};
const got = (l) => l.by && WHO[l.by];
export const LATELY = {
  reed: [
    { id: 'by', if: got, say: (l) => [`It was ${WHO[l.by]}, was it.`, 'You were already leaving when it hit you. I can tell from which side you are holding.'] },
    { id: 'streak', if: (l) => l.streak >= 5, say: (l) => [`You did ${num(l.streak)} in a row, up there, this time.`, 'I heard them. They were nearly the same distance apart.'] },
    { id: 'top', if: (l) => l.how === 'won', say: () => ['You went to the top again. Did you look at the view?', 'No. You looked at your feet. That is my fault. Next time, look at the view.'] },
  ],
  abbot: [
    { id: 'fell', if: (l) => l.falls >= 2, say: (l) => [`${cap(num(l.falls))} times you went down, this last time. I felt it in the stones.`, 'I put one on the pile for each. It is a very good pile.'] },
    { id: 'spared', if: (l) => l.spared.length >= 2, say: (l) => [`You let ${num(l.spared.length)} of them get up again.`, 'It makes a sound, you know. From down here it is like somebody not dropping a tray.'] },
  ],
  cook: [
    { id: 'eat', if: (l) => l.eat >= 6, say: (l) => [`${cap(num(l.eat))} helpings, on that last one. And no bowl.`, 'I have put a bowl by the bottom step. I am not going to ask if you saw it.'] },
    { id: 'none', if: (l) => !l.eat, say: () => ['You did not eat a thing up there.', '*She puts something in your hand and closes the hand for you.*'] },
    { id: 'by', if: got, say: (l) => [`${cap(WHO[l.by])}. Well. I have three recipes for that.`, 'You just bring me the one.'] },
  ],
  thread: [
    { id: 'floor', if: (l) => l.floor < 4 && l.how === 'left', say: (l) => [`You got as far as ${FLOOR[l.floor]}.`, '2:I had said that you would.', 'I had said further.', '2:We have never bet on anything before. She owes me a cup.'] },
    { id: 'dry', if: (l) => l.dry >= 3, say: (l) => [`There were ${num(l.dry)} rooms where nobody could find you.`, '2:We do that to each other. It is a good game, until you are the one that is left.'] },
  ],
  puppet: [
    { id: 'by', if: got, say: (l) => [`I heard that ${WHO[l.by]} got you! I am going to have a WORD with it!`, '2:He has been practising the word, dear. It is “Oi”.'] },
    { id: 'top', if: (l) => l.how === 'won', say: () => ['You went to the TOP! Again! Is it still THERE?', '2:He worries, dear. About it being left up there on its own.'] },
  ],
  lamp: [
    { id: 'top', if: (l) => l.how === 'won', say: () => ['I saw you come out at the top. You stood there quite a while.', 'I flashed twice. It does not mean anything. It is just what I would want somebody to do.'] },
    { id: 'left', if: (l) => l.how === 'left', say: (l) => [`I had the light on you as far as ${FLOOR[l.floor]}. Then you were coming the other way, a good deal faster.`, 'I moved the sandals off the bottom step in time. I was rather proud of that.'] },
  ],
  first: [
    { id: 'ate', if: (l) => l.ate.length >= 2, say: (l) => [`You brought ${num(l.ate.length)} of them down with you this time.`, 'Ask them their names tonight. It is easier in the dark, and it is easier early.'] },
    { id: 'spared', if: (l) => !l.ate.length && l.spared.length, say: () => ['You came down with nobody in you but the usual.', 'How loud was it?', '*You show it, with your arms.*', 'Yes. It does get smaller.'] },
  ],
  toad: [
    { id: 'left', if: (l) => l.how === 'left', say: () => ['You came back before you had finished.', 'I have always said that this is the best place to stop.'] },
    { id: 'top', if: (l) => l.how === 'won', say: () => ['I understand that you won.', '*He waits.*', 'I was seeing if there was anything else. There usually is not.'] },
  ],
  moth: [
    { id: 'fell', if: (l) => l.falls >= 1 && l.how === 'left', say: () => ['I caught the end of it. You came down in the second act, on your face.', 'Leave them wanting more. And you did, darling. You left them wanting a mop.'] },
    { id: 'top', if: (l) => l.how === 'won', say: () => ['A full run, and home before the cups were cold.', 'What did you do with your hands at the end? I only ask because I did it as well.'] },
  ],
}; // prettier-ignore

// they asked you for something a while ago, and have not mentioned it, and now they are mentioning it
export const NAG = {
  reed: ['That thing I said. I am not waiting for it.', 'I am standing here. It is different.'],
  toad: [
    'There is no hurry about that other matter.',
    '*He has written “no hurry” on a stone, and has put it where you will see it.*',
  ],
  abbot: [
    'I asked you for something, a while ago. I have been thinking about how I put it.',
    'It was more of a wish. You can leave it out in the rain.',
  ],
  cook: [
    'You have not forgotten what I said.',
    'I can see that you have not. You are holding your bowl like somebody who has not.',
  ],
  thread: [
    'We asked you something.',
    '2:We said we would not bring it up.',
    'I am not bringing it up. I am only saying that we said so.',
  ],
  puppet: ['Did you do it yet! The thing!', '2:He has asked me every morning, dear. I said that you would tell him.'],
  lamp: ['I hope I did not ask for too much, the other day.', 'I left the light on, in case you were looking for it.'],
  moth: ['About my little request. No pressure. I have only cleared the week.'],
  first: ['You have not done the thing I said.', 'Good. I mean: you have not pretended to. I used to pretend to.'],
};

// ---------------------------------------------------------------- more of what happens between them
export const MORE = [
  {
    id: 'whistle-lesson', need: 'reed-first-2', who: ['reed', 'first', 'puppet'],
    lines: [
      ['reed', 'You breathe in.'],
      ['puppet', 'I do not breathe!'],
      ['first', 'One of mine could do it. She says: pretend you are about to say something.'],
      ['', 'He pretends that he is about to say something. From somewhere in his chest there is a very small, terrible whistle.'],
      ['puppet', 'It was ME!'],
    ],
  },
  {
    id: 'bed-time', need: 'supper', who: ['cook', 'puppet', 'lamp'],
    lines: [
      ['cook', 'Bed.'],
      ['puppet', 'I am the NIGHT WATCH!'],
      ['lamp', 'I could sit up with him.'],
      ['cook', 'You were up all of last night with him.'],
      ['lamp', 'Yes. It was lovely. We saw a cloud.'],
    ],
  },
  {
    id: 'court', need: 'toad-abbot-1', who: ['toad', 'thread', 'cook'],
    lines: [
      ['thread', 'We would like you to settle something. It is about a cup.'],
      ['toad', 'Mm.'],
      ['cook', 'It is my cup.'],
      ['', 'Nobody had thought of that.'],
      ['toad', 'Next.'],
    ],
  },
  {
    id: 'choir', need: 'cook-abbot-2', who: ['abbot', 'reed', 'moth'],
    lines: [
      ['abbot', 'I have the first part. The shrimps have the second. We are short of a third.'],
      ['moth', 'I shall take it.'],
      ['reed', 'You have not heard it.'],
      ['moth', 'I shall take it very quietly.'],
      ['', 'She does. It is the first thing she has ever done from the back.'],
    ],
  },
  {
    id: 'height', need: 'thread-lamp-2', who: ['thread', 'lamp', 'reed'],
    lines: [
      ['thread', 'Stand against the post. We are writing down how tall everyone is.'],
      ['reed', 'With the leg, or without?'],
      ['lamp', 'I am different heights.'],
      ['thread2', 'We have put you down as “evening”.'],
    ],
  },
  {
    id: 'birds', need: 'first-abbot-1', who: ['first', 'abbot', 'thread'],
    lines: [
      ['first', 'That is a dipper. That is a petrel. That is a bit of rope.'],
      ['thread', 'How do you know?'],
      ['first', 'One of mine tells me.'],
      ['abbot', 'And what does she say about the rope?'],
      ['first', 'She says it is a very good bit of rope.'],
    ],
  },
  {
    id: 'mountain', need: 'toad-moth-2', who: ['moth', 'toad', 'puppet'],
    lines: [
      ['moth', 'You are the mountain. He climbs you, and at the top he understands something.'],
      ['puppet', 'What do I understand!'],
      ['moth', 'That is between you and the mountain.'],
      ['', 'He climbs up. He sits there. After a time he pats it.'],
      ['toad', 'Mm.'],
      ['puppet', 'I UNDERSTAND!'],
    ],
  },
  {
    id: 'salted', need: 'reed-cook-1', who: ['cook', 'reed', 'first'],
    lines: [
      ['reed', 'It wants salt.'],
      ['', 'Everybody stops.'],
      ['cook', 'What did you say?'],
      ['reed', 'It is a bit under.'],
      ['first', 'I thought so too, but I did not know that one could say.'],
    ],
  },
  {
    id: 'name', need: 'thread-puppet-2', who: ['thread', 'puppet', 'abbot'],
    lines: [
      ['thread2', 'We need another name. There is one between us and it is her week.'],
      ['puppet', 'You can have LITTLE! I am not using it!'],
      ['abbot', 'It is a good name. It has hardly been worn.'],
      ['thread2', 'Little.'],
      ['', 'She tries it, facing the sea, where nobody is. Somebody turns round. It is her.'],
    ],
  },
  {
    id: 'moon', need: 'moth-lamp-2', who: ['lamp', 'moth', 'toad'],
    lines: [
      ['moth', 'I have been in love with a great many lights. They were all out of reach.'],
      ['lamp', 'I could come down a bit.'],
      ['moth', 'That is what frightens me about you.'],
      ['toad', 'Sustained.'],
    ],
  },
  {
    id: 'sitting', need: 'toad-reed-2', who: ['toad', 'reed', 'cook'],
    lines: [
      ['', 'There are three chairs. The heron is standing beside hers.'],
      ['cook', 'It will not bite.'],
      ['reed', 'I know what it does.'],
      ['toad', 'I could look the other way.'],
      ['', 'He does. So does Auntie Salt. There is a very small creak.'],
    ],
  },
  {
    id: 'snow', need: 'hide', who: ['lamp', 'thread', 'puppet'],
    lines: [
      ['puppet', 'It is falling off the SKY!'],
      ['lamp', 'It is snow. I used to be above it.'],
      ['thread', 'Each one is different.'],
      ['thread2', 'How awful for them. How nice.'],
      ['puppet', 'I have got one! I have got one! It has gone! It was MINE!'],
    ],
  },
  {
    id: 'practice-sorry', need: 'first-abbot-1', who: ['first', 'abbot', 'reed'],
    lines: [
      ['first', 'I am sorry about the one with the whistle.'],
      ['', 'It does not say anything else. You can see it not saying anything else.'],
      ['reed', 'Yes.'],
      ['abbot', 'That was very good.'],
      ['reed', 'Do not mark it.'],
    ],
  },
  {
    id: 'dinner-for-one', need: 'table', who: ['cook', 'first', 'moth'],
    lines: [
      ['moth', 'We have cooked. All of us. You are not to look at the kitchen.'],
      ['cook', 'What is it?'],
      ['first', 'It was going to be soup.'],
      ['', 'She eats all of it, with a knife and fork, because that is what it needs.'],
      ['cook', 'Who did the salt?'],
      ['first', 'I did. I tasted it, and then I gave it back.'],
    ],
  },
]; // prettier-ignore

// These only happen if you had something to do with it. if: (c) => what must be true. c.met(id), c.open(id), c.gave(id)
export const BECAUSE = [
  {
    id: 'w-whistle', if: (c) => c.gave('whistle'), who: ['reed', 'cook'],
    lines: [
      ['', 'There is a horrible noise from the shallows. It stops. It starts again.'],
      ['cook', 'Can somebody tell her that it is broken?'],
      ['reed', 'It is not broken.'],
      ['', 'The cook looks at her for a moment. Then she goes and puts the kettle on, loudly, in time.'],
    ],
  },
  {
    id: 'w-table', if: (c) => c.open('shore:table'), who: ['cook', 'reed', 'abbot'],
    lines: [
      ['abbot', 'This is a door.'],
      ['cook', 'It is a table. It is lying down.'],
      ['reed', 'Which door?'],
      ['', 'The cook looks at the heron, and turns a corner of the cloth back, so that she can see there is no handle.'],
    ],
  },
  {
    id: 'w-kite', if: (c) => c.open('shore:kite'), who: ['puppet', 'thread'],
    lines: [
      ['thread', 'Is it hard, being the one on the ground?'],
      ['puppet', 'It keeps PULLING! I think it wants to go and I think it likes that I have GOT it!'],
      ['', 'Above them the hand turns its back for a minute. It is probably the wind.'],
    ],
  },
  {
    id: 'w-stars', if: (c) => c.open('shore:stars'), who: ['lamp', 'first'],
    lines: [
      ['first', 'Those lights in the water. I ate a good many of those.'],
      ['lamp', 'They came back.'],
      ['first', 'Yes. I have been sitting here, trying to think why they would.'],
      ['lamp', 'I do not think it is about you.'],
      ['', 'It seems to be a weight off.'],
    ],
  },
  {
    id: 'w-bell', if: (c) => c.open('shore:bell'), who: ['abbot', 'puppet', 'reed'],
    lines: [
      ['puppet', 'I get to ring it!'],
      ['reed', 'When the lesson is over.'],
      ['puppet', 'Is it over?'],
      ['reed', 'No.'],
      ['', 'He holds the rope. He is trembling with it. The Abbot begins, very slowly, to raise one finger.'],
    ],
  },
  {
    id: 'w-stool', if: (c) => c.gave('stool'), who: ['toad', 'moth'],
    lines: [
      ['moth', 'Is this seat taken?'],
      ['', 'The toad thinks about it. The moth stays standing, exactly as she is, for an hour and ten minutes.'],
      ['toad', 'No.'],
    ],
  },
  {
    id: 'w-swing', if: (c) => c.open('shore:swing'), who: ['puppet', 'first', 'thread'],
    lines: [
      ['thread', 'You hold on here, and here, and then you let us push you.'],
      ['first', 'And then I go away.'],
      ['thread2', 'And then you come back.'],
      ['', 'It goes away. It comes back. Its whole face has changed.'],
      ['first', 'Again.'],
    ],
  },
]; // prettier-ignore

// Pell, once it has started passing. Two or three lines, a different few each time, then round again
export const PELL = [
  ['I was passing.', '*It has brought a cushion.*'],
  [
    'You did not take the bite. I had shut my eyes.',
    'When I opened them you were just standing there. It was very rude. Thank you.',
  ],
  ['Is it raining, up there? In you?', '*You check.*', 'No. I did not think so. It has that look.'],
  ['I tried living in a boot. It was all one room.', 'I am not saying anything against boots.'],
  [
    'They have asked if I would like a tent. I said that I have a scabbard.',
    'They asked if I would like a tent as well. I had not known that you could have as well.',
  ],
  [
    'The one you ate used to practise at this time of day. You could hear it from inside. Whoosh, and then a bit where she dropped it.',
    '*You do the cut. You drop it.*',
    'Yes. Exactly like that.',
  ],
  ['I have decided to stay until I leave.'],
];
