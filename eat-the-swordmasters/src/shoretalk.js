// Everybody who lives on the shore: what they say, in what order, to whom, and what they hand you on the way out.
// No DOM and no three.js in here, so the whole of it can be read and tested in node.
//
// A conversation is a list of lines, one bubble each:
//   'text'            the master speaks          '*text'   something that happens, spoken by nobody
//   '2:text'          the other body speaks: the dark twin, or the hand above Little Marrow
//   { ask: [[label, [lines...], memory], ...] }  you answer      { gift: 'id' }   they give you something
import { MASTERS } from './data.js';
import { MORE } from './longtalk.js';
import { SKYMOMENTS, today } from './livetalk.js';
import { shoreAir } from './liverules.js';

// Small enough that a hunt with one is still the same hunt. You can only carry one.
export const GIFTS = {
  lunch: { name: 'A packed lunch', desc: '+12 health for the next hunt', from: 'cook', max: 12 },
  wick: { name: 'A spare wick', desc: 'One more art charge to start the next hunt', from: 'lamp', meter: 1 },
  feather: { name: 'A red feather', desc: 'You start the next hunt with Quick Eye', from: 'reed', mut: 'eye' },
  chip: { name: 'A chip of shell', desc: '+10 health for the next hunt', from: 'abbot', max: 10 },
  knot: { name: 'A knot', desc: 'You start the next hunt with Slick Skin', from: 'thread', mut: 'slick' },
  splinter: { name: 'A bit of knee', desc: 'You start the next hunt with Splinter', from: 'puppet', mut: 'splinter' },
  pebble: { name: 'A chewed stone', desc: 'You start the next hunt with Greedy Beak', from: 'first', mut: 'beak' },
  exhibit: { name: 'Exhibit four', desc: '+10 health for the next hunt', from: 'toad', max: 10 },
  dust: { name: 'Wing dust', desc: 'One more art charge to start the next hunt', from: 'moth', meter: 1 },
};
export function applyGift(p, id) {
  const g = GIFTS[id];
  if (!g) return null;
  if (g.max) {
    p.max += g.max;
    p.hp += g.max;
  }
  if (g.meter) p.meter = Math.min(p.meterMax, p.meter + g.meter);
  if (g.mut) p.mut[g.mut] = 1;
  return g;
}

export const TALK = {
  reed: {
    here: 'Somebody is standing in the shallows',
    steps: [
      ['So this is where you keep the water.', 'I will stand here. I am not staying. I am standing.'],
      [
        'You walk like a spilled bag.',
        'That is not an insult. A bag has never once fallen over.',
        'Which one is your back foot?',
        {
          ask: [
            ['"This one."', ['No.', '*She does not say which one it is instead.*']],
            ['"All of them."', ['Good. Then never be in front of yourself.'], 'backfoot'],
          ],
        },
      ],
      ['My student had a cough. You have it too, only in the mornings.', 'I have been listening. Do not get rid of it.'],
      ['They ask me about the leg.', 'A hundred years ago I lifted it to take a step. Then I thought: where?'],
      [
        'Do you know her name? You ate it with the rest.',
        '*You open your beak. Something comes out that is not quite a word.*',
        'Yes. She never could say it either.',
      ],
      ['Here. This fell off.', 'I did not pull it off for you. It fell off, and you were next.', { gift: 'feather' }],
      [
        'The drowned cut. Show me.',
        '*You show her.*',
        'You drop your elbow. She dropped her elbow. I told her about it for nine years.',
        'Leave it.',
      ],
      [
        'I came down here to hate you. It is a good shallow for that. Flat, cold, quiet.',
        'I keep being asked to look at things.',
      ],
      [
        '*She puts the other foot down. It goes into the water without any sound at all.*',
        'There.',
        'That is where.',
        '*After a while she picks it up again, out of politeness to the leg.*',
      ],
      ['You were a long time up there.', 'I was not counting. I was standing, and it was a long time.'],
    ],
    small: [
      'Weight back.',
      'The tide is late. I have mentioned it to the tide.',
      'I will be up there before you are. I have longer legs.',
      'There is a fish. It thinks I am a reed. I am.',
      'Go and bother someone who sits.',
    ],
    cut: ['Elbow.', 'I felt the wind of that. The wind was better.'],
    on: {
      back: ['You ate me.', 'I have had worse mornings. Stand up straight.'],
      died: ['I could hear you all the way down the stair.', 'You sounded like somebody falling with a drawer of spoons.'],
      clean: ['Not once? You did not fall once?', '*She looks at your feet, all of them, as if they had gone behind her back.*'],
      ate: {
        cook: ['The pot is cold. I only noticed because I had gone over to complain about it.'],
        abbot: ['It is very quiet over there now. I used to stand here and wish he would stop.'],
        first: ['You ate the one who had stopped.', 'Think about that. Think about it on one leg.'],
        puppet: ['He had it nearly right, you know. The foot.', 'He had it nearly right on his own.'],
        any: ['There is one fewer of us to stand near.', 'I am not going to turn round. You can say it to my back.'],
      },
      blade: { needle: ['That is mine. Hold it further back. No. Further.', 'There. Now it is yours, and it is still mine.'] },
      end: {
        eater: ['You sat in that chair. I saw the light change at the top.', 'Get in the water. You smell of sitting.'],
        school: [
          'They have put me down for mornings.',
          'I said I would not teach. They said nobody would notice. They were right.',
        ],
        between: ['You stood half in and half out for a whole night. I watched.', 'It was not bad. It was nearly a stance.'],
      },
      full: ['There are a great many people on this beach.', 'One of them asked if my leg was all right. I said which.'],
    },
  },

  abbot: {
    here: 'Somebody is humming',
    steps: [
      ['There is a draught in me.', 'I have been standing in it all morning. I recommend it.'],
      [
        'Listen.',
        '*The wind goes across the crack in his shell. It makes one low note.*',
        'That is me. All those years and I never heard it.',
      ],
      [
        'I was hit by the sea every day for three hundred years. I took it personally for the first two hundred.',
        'It turns out it was only arriving.',
      ],
      [
        'I am putting one stone on another stone.',
        'In the abbey this was called prayer, and it took four hours.',
        'Here it is called putting one stone on another stone.',
      ],
      [
        'Something small has moved into the crack. A shrimp. I have not told anyone.',
        'Should I ask it for rent?',
        {
          ask: [
            ['"Yes."', ['It has offered me a song.', 'I have accepted. We both feel cheated.'], 'rent'],
            ['"No."', ['No. That is what I thought too.', 'It has started bringing friends.'], 'norent'],
          ],
        },
      ],
      [
        'I owe nobody an apology. I had that carved over the door.',
        'Yesterday I remembered a novice. He spilled the oil. I was loud.',
        '*He puts a stone down. He picks it up again.*',
      ],
      [
        'This came off when you hit me.',
        'Put it under your skin, on the left. That is where you leave yourself open.',
        { gift: 'chip' },
      ],
      [
        'I have written to the novice.',
        'I wrote: the oil was never the point. Then I crossed that out and wrote: sorry.',
        'It is a much shorter letter.',
      ],
      [
        '*There is a folded paper under the top stone.*',
        'He answered. He is a baker now. He does not remember any oil.',
        'He remembers that I hummed.',
      ],
      [
        'I owe you one as well. I was rude about your size.',
        'You are a very small part of the sea. So am I.',
        'I said it as a complaint, and it is not one.',
      ],
    ],
    small: [
      'Mind the stones. They are not doing anything. That is why.',
      'A wave got as far as my foot today. I said good morning to it.',
      'I am thinking of having a window put in.',
      'It fell down in the night. The tower. I was not upset. I checked.',
      'Hm hm hm. Hm. No, that is all of it.',
    ],
    cut: ['That is how the crack started, you know.', 'Very good. Now do it to nothing, more gently.'],
    on: {
      back: [
        'You were very thorough, the last time.',
        'I would like you to know that the inside of you is damp, and has a good echo.',
      ],
      died: ['I hear it went badly.', 'I have also been carried down that stair. They had to go and get a cart.'],
      clean: ['Nothing got in at all?', 'Be careful. I did that for three hundred years.'],
      ate: {
        reed: ['There is one footprint, over in the shallows. The sea has been round it twice.'],
        cook: ['I was getting used to being warm in there.'],
        first: ['The chair is empty. I moved it out of the sun, in case.', 'I do not know in case of what.'],
        thread: ['I know two hymns with a second part. I have been trying to do both.'],
        any: [
          'I hummed, and I got to the place where somebody usually tells me to stop.',
          'I went on to the end. It is not a good ending.',
        ],
      },
      blade: { penance: ['Penance. I called it that when I was young, and meant it for other people.'] },
      end: {
        eater: [
          'So you had the top step and the chair and nobody to tell you to get up.',
          'I have had that. The view is mostly of the stair.',
        ],
        school: ['I am to teach falling down. I told them I had only done it once.', 'They said that was the right number.'],
        between: ['Undecided? Good. A door that is open a crack is still a door.'],
      },
      full: ['Seven voices, this morning, and not one of them was mine.', 'I lay here and listened to it get in.'],
    },
  },

  cook: {
    here: 'Something smells of dinner',
    steps: [
      ['You are thin. You are all arms and no dinner.', 'Sit. No. On something.'],
      [
        'What did the last one taste of?',
        {
          ask: [
            [
              '"I do not remember."',
              ['Then eat slower.', 'If you are going to do a thing like that, you can at least be there for it.'],
            ],
            ['"Of them."', ['Hm.', 'That is the right answer. It is a terrible answer, and it is the right one.'], 'ofthem'],
          ],
        },
      ],
      ['People ask do I mind, cooking in my own shell.', 'Where else would I cook? I know where everything is.'],
      ['This is for later.', '*You look at it.*', 'LATER.', { gift: 'lunch' }],
      [
        'There are two salts. There is the good salt, and there is the salt for visitors.',
        '*She gives you some on the end of a claw. You are not told which.*',
        {
          ask: [
            [
              '"The good one."',
              ['*She turns away and is busy with the pot for quite a long time.*', 'It was the visitors’. But thank you.'],
              'goodsalt',
            ],
            ['"The other one."', ['Hm.', 'You will get the good one when you stop bolting it.']],
          ],
        },
      ],
      [
        'I taught at the abbey for a while. The novices were afraid of me.',
        'They were also the first novices in a hundred years with cheeks.',
      ],
      [
        'I have written down how to cook me. Page one is thigh. It is on the shelf, if it is ever needed.',
        'I would rather you knew and did not, than did not know.',
      ],
      ['Nobody cooks for a cook.', 'It is not a sad thing. Do not make a face. It is just a thing about cooks.'],
      {
        if: (c) => c.n >= 3,
        say: [
          '*There is a bowl on the sand that is not one of hers. It has been made badly, by several people, none with the right number of hands.*',
          'It is dreadful. There is a stone in it.',
          '*She has finished it.*',
        ],
      },
      ['That was the good salt, by the way. This morning. In yours.', 'Do not make a thing of it. Eat.'],
    ],
    small: [
      'You are standing in the smoke.',
      'It is not ready. It is never ready when you ask it.',
      'If you are looking for something to do, that spoon is dirty.',
      'Chew.',
      'I put a bit of kelp in. Nobody has said anything. They will.',
    ],
    cut: ['Not over the food.', 'If you want to cut something, there are onions.'],
    on: {
      back: ['You did the shoulder first. I said thigh, then shoulder.', 'I could tell. I was there.'],
      died: [
        'You fell down because you went up hungry.',
        'Do not argue. I have seen what you carry in your pockets, and it is nothing.',
      ],
      clean: ['Not a scratch, and you still have not eaten.', 'That is not strength. That is showing off to a soup.'],
      ate: {
        abbot: ['I made too much.', 'He finishes the pot. So I made too much. That is all it is.'],
        first: [
          'One bowl, every evening, and then it stopped. Do you know how long that took?',
          'I have washed it up. I do not know where to put it.',
        ],
        puppet: ['He never kept any of it in. It went down his leg.', 'I am still putting out the little bowl.'],
        reed: ['She said there was too much salt. Every day.', 'There is nobody to put too much in for.'],
        any: ['I have set the wrong number of bowls. I counted twice.', 'You can carry that one back yourself.'],
      },
      blade: { penance: ['That is a cleaver somebody was sad at. Give it here a minute, it wants oil.'] },
      end: {
        eater: ['Everybody, was it. In one sitting.', 'And did you enjoy it? No. I could have told you. You had no bread.'],
        school: ['They want me to teach. I said I am teaching. What did they think the soup was?'],
        between: ['Half a mouthful is a rude thing to leave on a plate.', 'It is still better than the whole one. Sit down.'],
      },
      full: ['I need a bigger me.', '*She looks at the bowls, all along the sand, and does not seem to mind at all.*'],
    },
  },

  thread: {
    here: 'Two people are putting up one hammock',
    steps: [
      [
        'We are practising standing.',
        '2:We are practising standing.',
        'We said that at the same time. We are practising not doing that, as well.',
      ],
      [
        'We are making a cloth. One of us goes over. One of us goes under.',
        '2:I am always under.',
        'We have never mentioned that before.',
        '2:No.',
      ],
      ['2:One of us likes mornings.', 'One of us does not.', '2:We are trying to find out which.'],
      [
        'You fought us. You looked at both of us. Which of us was better?',
        {
          ask: [
            [
              '"The pale one."',
              [
                '*They do not look at each other.*',
                'It is only an opinion.',
                '2:We have never had one before. It is sharp, isn’t it?',
              ],
              'pale',
            ],
            [
              '"The dark one."',
              [
                '2:Oh.',
                '*She says it very quietly. It is the first thing she has ever said that the other one has not.*',
                'Well. I thought so too.',
              ],
              'dark',
            ],
          ],
        },
      ],
      [
        '2:I went for a walk.',
        'I did not.',
        '*They both look at the footprints, forty out and forty back.*',
        '2:I thought of something. I have not told her what.',
        'It is awful. What was it? It is wonderful. What was it?',
      ],
      ['We tied this. It does not hold anything.', '2:Pull it when you do not know where to stand.', { gift: 'knot' }],
      ['We used to finish each other’s', '2:Soup.', 'Sentences.', '2:I have wanted to say soup for years.'],
      [
        'We had one name between two. We have been wondering who should have it.',
        '2:We thought we might cut it.',
        {
          ask: [
            [
              '"Share it."',
              ['Week about, then.', '2:I will have it first. I have already thought of some things to be called to.'],
              'share',
            ],
            [
              '"Get another one."',
              [
                'Get another one.',
                '2:You can just get another one?',
                '*They look out at the sea as if there might be one in it.*',
              ],
              'another',
            ],
          ],
        },
      ],
      [
        '*They are sitting back to back again.*',
        'We know how to stand now. This is just leaning.',
        '2:It is completely different.',
        'It is exactly the same. It is nice.',
      ],
      [
        '2:I was thinking about the tide.',
        '*You wait for the other one to say it too. She does not.*',
        'What about it?',
        '*She really does not know.*',
      ],
    ],
    small: [
      'We are fine.',
      'One of us is fine.',
      'Do not stand between us. No. Do, actually. It is interesting.',
      'We dropped a stitch in the spring and only found it now.',
      'She has been humming. I do not know where she got it.',
    ],
    cut: ['We both ducked. Different ways!', 'You have cut the thread. It is all right. Now there are two.'],
    on: {
      back: [
        'You ate one of us and the other one went out, like a lamp.',
        '2:I had just started to say something. It was: wait.',
      ],
      died: ['You came down the stair on your back.', '2:One of us laughed. We have talked about it.'],
      clean: ['Nobody touched you.', '2:Was it lonely? It sounds lonely.'],
      ate: {
        lamp: ['We leave a line out so we can find each other at night.', '2:We did not need one before.'],
        puppet: ['The string is back on our post. The long pink one.', '2:Folded.'],
        abbot: [
          'He used to answer letters. We put one under his stones anyway.',
          '2:I put one too. I did not tell her what was in it.',
        ],
        any: ['We counted everyone last night. We each got the same number.', '2:We checked it again, separately.'],
      },
      blade: {
        pair: ['You are carrying us. Left and Right.', '2:They argue if you leave them in the same place too long. Good.'],
      },
      end: {
        eater: ['All of them, all inside, all agreeing with you.', '2:We know what that is like. Come away from there.'],
        school: ['We are teaching leaning.', '2:I am teaching standing. It is the room next door. There is no wall.'],
        between: ['You could not decide.', '2:Welcome.', 'Thank you.', '2:I was talking to the squid.'],
      },
      full: ['Everyone here is only one person. All day long.', '2:I do not know how they carry it all.'],
    },
  },

  puppet: {
    here: 'Somebody small has fallen over',
    steps: [
      ['Hello! I am a brave swordsman! I walked here!', '2:He did, dear. I only watched. It was unbearable.'],
      ['I fell over eleven times! I counted! Then I fell over again!', '2:Twelve, dear.'],
      [
        'What do you do with the other foot, while the first one is busy?',
        {
          ask: [
            ['"Nothing. Wait."', ['Wait! Like a secret!', '*He does it. It works for two whole steps.*'], 'wait'],
            [
              '"I have eight."',
              ['EIGHT?', '*He has to sit down.*', '2:You have upset him, dear. He will be up all night.'],
              'eight',
            ],
          ],
        },
      ],
      [
        '2:I have had these fingers up since he was a stick, dear. I do not know where to put them now.',
        '*The hand tries resting on the sand. It comes straight up again.*',
        '2:No. Too soon.',
      ],
      ['This is a bit of me! It came off my knee! You can have it! I have another knee!', { gift: 'splinter' }],
      [
        '2:I have cut the strings, dear. He has not noticed. Do not say anything.',
        'Look! I can do a turn!',
        '*He cannot do a turn.*',
      ],
      ['I had a dream! I have never had one! I was a tree, and nobody minded!'],
      [
        'I am not a brave swordsman. I asked. You have to be frightened first and then do it anyway.',
        'I do not know how to be frightened! Could you do some?',
        '*You make yourself as large as you go.*',
        'Oh! There it is! Oh, I hate it!',
        '*He does not step back.*',
      ],
      [
        '2:He asked if he could go round the rocks by himself. Where I cannot see.',
        '2:I said yes. I have been looking at those rocks for an hour, dear.',
        '*Something small waves from behind them. The hand waves back with all of itself.*',
      ],
      ['Hello! I am Marrow!', '2:Just Marrow, dear. He says the other word was mine.'],
    ],
    small: [
      'Left! Then the other left!',
      'I sat on a crab! It was fine about it!',
      '2:He has sand in all of his joints, dear. He is delighted.',
      'I am practising stopping! I will tell you when I',
      '2:Would you walk behind him for a bit, dear? Do not look as if you are.',
    ],
    cut: ['En garde! I do not have mine! I put it down somewhere!', '2:Not near his strings, dear. Habit. There are no strings.'],
    on: {
      back: ['Hello! Have we met!', '2:We have, dear.', '*The hand has moved, very slightly, so that it is between you.*'],
      died: ['You fell over too! At the top! With everybody looking!', 'Was it a good one?'],
      clean: ['You did not fall over at ALL? How will you know how to do it?'],
      ate: {
        lamp: ['It is dark at my bit! Did somebody forget?', '2:Yes, dear. Somebody forgot.'],
        cook: ['I do not get hungry! I just used to hold the bowl!'],
        reed: ['I am still doing the foot! In case she looks!', '2:She will not be looking, dear.', 'In CASE!'],
        first: ['The big one said I was funny. Then it went up the stair.', '2:Come and practise, dear. Come over here.'],
        any: ['Somebody is not here! I can tell because I waved and it did not go anywhere!'],
      },
      blade: { pair: ['You have two swords! One for each foot!'] },
      end: {
        eater: ['Were you the biggest? At the top?', '2:Do not ask, dear.', 'Were you all right, though?'],
        school: ['I am in SCHOOL!', '2:He sits at the front. He put his hand up, dear. Nobody pulled it.'],
        between: ['You stopped in the middle! I do that! It is called resting!'],
      },
      full: ['I know everybody! I know everybody on the whole beach!', '2:He does, dear. I am still learning the names.'],
    },
  },

  lamp: {
    here: 'Somebody has left a light on',
    steps: [
      [
        'I have set it down. It is a very ordinary lantern.',
        'People came up all that way to look at it, and I used to think: please do not look closely.',
      ],
      [
        'You were down there once, in the dark, with your mouth open. I used to drop you things. Did you ever get them?',
        {
          ask: [
            ['"Yes."', ['*The light goes up a little.*', 'Oh. Nobody ever said.'], 'gotthem'],
            ['"What things?"', ['Crumbs, mostly. A spoon, once.', 'I am sorry about the spoon.'], 'spoon'],
          ],
        },
      ],
      ['I have never landed. People think it is pride.', 'I do not know how far down it is.'],
      [
        'Take a bit of wick. It is what I am mostly made of.',
        'If it goes out, hold it and think of somebody unreasonable.',
        { gift: 'wick' },
      ],
      [
        'Someone asked me to leave a light on last night, so they could find their other sandal.',
        'It is the nicest thing I have ever been asked to do.',
      ],
      [
        '*They are lower than usual. The hem of the robe is almost in the sand.*',
        'Do not look.',
        '*You look at the sea.*',
        'It is warm. Nobody told me it would be warm.',
      ],
      [
        'I said I would show you what you look like. I said it to be cruel.',
        '*They hold up the light. Your shadow has a great many arms, and every one of them is holding something.*',
        'There. That is all I ever saw.',
      ],
      [
        'I put it out last night, just to see.',
        'It was dark, and then after a bit it was only night.',
        'There were so many other lights. I had always been in the way of them.',
      ],
      ['I have landed eleven times.', 'Fourteen. I was not going to say.'],
      ['If you are late coming down, I will be on.', 'That is not a promise. It is just what I am like.'],
    ],
    small: [
      'You are standing in your own light. Everybody does.',
      'I am not hovering. I am near.',
      'There is a shrimp out there who thinks I am the moon. I have not said anything.',
      'It gets late here in a very pleasant order.',
      'Shall I turn round? I am told it is bright.',
    ],
    cut: ['Please. The wick.', 'You looked very far away just then.'],
    on: {
      back: [
        'You had me inside you for a while. I could see everything.',
        'It is not as dark in there as you think. I would have said so, if you had asked.',
      ],
      died: ['I watched you go up and I watched you come down.', 'I turned the light away for the last part.'],
      clean: ['You were very bright, all the way up. I did not have to look for you once.'],
      ate: {
        puppet: ['I have left a light on by the rocks.', 'He said he would only be a minute.'],
        thread: [
          'Two sets of footprints went out along the water last week, and somebody was laughing.',
          'I keep the light on them. They are nearly gone.',
        ],
        reed: ['She used to throw one long shadow, just before dark. I had begun to set my evening by it.'],
        first: ['I can see the chair from here. I have been looking at it as if it might do something.'],
        any: ['There was one more shadow yesterday.', 'I have been moving the light about, in case it was me.'],
      },
      blade: { wick: ['You have lit it properly. Most people hold it too far away.', 'You have to be a little bit willing.'] },
      end: {
        eater: ['There was a light at the top, and then somebody sat down in front of it.'],
        school: ['They have asked me to teach the late class.', 'It is called going home. We walk everyone to where they sleep.'],
        between: ['You are lit on one side. It suits you. Most people only stand like that at doors.'],
      },
      full: ['From up here it looks like a town.', 'I came down to check, and it was all just people I know.'],
    },
  },

  first: {
    here: 'Somebody has brought the chair down',
    steps: [
      [
        'You brought the chair down.',
        '*You did not. You both look at the chair.*',
        'Somebody did, then. Sit. No. That one is mine.',
      ],
      [
        'Are you full yet?',
        {
          ask: [
            ['"Yes."', ['No, you are not. But you said it faster than last time.'], 'saidyes'],
            [
              '"No."',
              ['No. Nor am I.', 'Look at the water. It has eaten everything there is, and it still comes back to see.'],
              'saidno',
            ],
          ],
        },
      ],
      [
        'I had nine of them in me. They stopped arguing a long time ago. I thought that was peace.',
        'I think they were waiting for me to ask them something.',
      ],
      [
        'One of mine knew birds. I ate her for her left hand.',
        'That one there is a dipper. That one is not anything. It is a bit of rope.',
      ],
      ['I have not eaten since you came up the stair.', 'It is very loud at first. Then it is only weather.'],
      [
        'You will want to know how I stopped.',
        'I did not stop. I am stopping. I was stopping this morning when you came over and interrupted.',
      ],
      [
        'I carried this in my cheek for forty years, so as to have something to chew.',
        'You have it. I am trying without.',
        { gift: 'pebble' },
      ],
      [
        'You found a body, and a sword, and an appetite. So did I. The same shallow.',
        'Mine had a red scarf too.',
        '*You look at your scarf.*',
        'They are always somebody’s student.',
      ],
      [
        '*The chair is empty. It is sitting next to the chair, on the sand.*',
        'I wanted to see if it was the chair.',
        'It was a bit the chair.',
      ],
      ['Are you full yet?', '*You think about it properly.*', 'There. That is longer than I ever took.'],
    ],
    small: [
      'Sit down.',
      'I am not looking at anybody. I am looking at the water.',
      'You breathe loudly. So did I. It is the gills.',
      'They let me hold the ladle yesterday. I gave it back.',
      'Nine of them, and not one could swim. Think of that.',
    ],
    cut: ['Yes. Very sharp. Put it down when your arm is tired, not after.', 'I used to do that. I used to do that at supper.'],
    on: {
      back: [
        'You ate me, and I sat in you, and it was exactly like being me.',
        'I am sorry. I would have warned you, but it was already loud in there.',
      ],
      died: ['You fell. Good. I went up in one night and never fell once.', 'Nobody ever told me I could come down.'],
      clean: ['One night, no falls. I remember that.', 'Come and sit by me for a while. Longer than you want to.'],
      ate: {
        cook: ['I am hungry again.', '*It does not say it like a joke.*'],
        puppet: ['He was made of wood. You cannot even have wanted to.', 'I know. I know. That is how I know.'],
        reed: ['She was telling me about her student. She had got as far as the door.'],
        any: ['Did it work?', '*It asks as if it would really like to know.*'],
      },
      blade: {},
      end: {
        eater: [
          'So you had a go in the chair.',
          'It is a bad chair. I said that to them when I brought it down. Nobody can sit in it properly.',
        ],
        school: [
          'They asked what I could teach. I said I know what everybody here tastes of.',
          'They have put me down for lunch duty.',
        ],
        between: ['Half is harder than none. I could never do half.'],
      },
      full: [
        'All these people, this close, and I am only looking at the water.',
        '*It sounds proud. It sounds as if it has just found out what the word is for.*',
      ],
    },
  },

  toad: {
    here: 'Somebody very large has sat down',
    steps: [
      ['*You say hello. Some time goes by.*', 'Hello.', 'I wanted to be sure.'],
      [
        'I have tried eleven hundred cases. I have not finished any of them. They have mostly sorted it out by now.',
        'That is what a court is for.',
      ],
      ['You are waiting for me to say something wise.', '*You wait.*', 'There. You are doing it yourself.'],
      [
        'You are accused of eating people. How do you plead?',
        {
          ask: [
            [
              '"Guilty."',
              ['Noted.', 'Sentence will be passed when I have thought of one. Go about your business. It may be years.'],
              'guilty',
            ],
            ['"Hungry."', ['That is not a plea.', '*The tide goes out. The tide comes in.*', 'I will allow it.'], 'hungry'],
          ],
        },
      ],
      [
        'A fly has been sitting on my nose since the full moon. I believe it is waiting as well.',
        'I have the greatest respect for it.',
      ],
      ['Exhibit four. A pebble. Nobody ever claimed it.', 'Nobody ever claimed the case, either. Take it.', { gift: 'exhibit' }],
      [
        'In my whole life I have moved first once.',
        '*You wait.*',
        'She said no. It was a perfectly good answer. I have been over it many times and I cannot fault it.',
      ],
      ['Somebody has left a stool next to me. I have not asked who.', 'I am letting it come out on its own.'],
      [
        'I have reached a verdict in your matter.',
        '*You put down everything you are holding.*',
        'You are to come back here, and be asked again.',
        'It is the longest sentence I have.',
      ],
      ['*It is very quiet.*', 'The fly has gone.', 'It won.', '*You have never seen anyone so satisfied.*'],
    ],
    small: [
      '*The toad breathes in. You get tired of waiting for the other half.*',
      'Mm.',
      'I heard you the first time. I am enjoying it.',
      'Is it still the same day? No, do not tell me.',
      '*The toad blinks, one eye and then, after some thought, the other.*',
    ],
    cut: ['Objection.', '*Long after you have put the sword away, the toad flinches.*'],
    on: {
      back: ['You ate me. I had seen it coming for some time.', 'I did not like to interrupt.'],
      died: ['You were hasty. I will tell you where, when I have finished watching it.'],
      clean: ['You waited for them. All of them.', '*The toad closes its eyes, the way other people clap.*'],
      ate: {
        any: [
          'There is an empty place in the gallery.',
          'I am not going to say anything. I am going to look at you, and we will see how long that takes.',
        ],
      },
      blade: {},
      end: {
        eater: ['You passed sentence on everyone, and there was nobody left to read it to.'],
        school: ['I am to teach a class. It has not begun yet. It is going very well.'],
        between: ['An open verdict. I could not have put it better, and I would have taken years.'],
      },
      full: ['Very crowded. I have been hurried twice since the summer.'],
    },
  },

  moth: {
    here: 'Somebody has put up a small stage',
    steps: [
      ['Oh, you are looking. Good. Stay like that.', '*She turns, slightly, so that you have the better wing.*'],
      ['When nobody is watching, I stop. I do not mean I am sad. I mean I stop. Like a door.'],
      ['I have played every master on that stair. The heron was the hardest.', 'It is all in what you do not do with the leg.'],
      [
        'Shall I do the death scene or the dinner scene?',
        {
          ask: [
            [
              '"The death."',
              [
                '*She dies for several minutes. Near the end she gets up to move a stool, and lies down again.*',
                'You may breathe.',
              ],
              'death',
            ],
            [
              '"The dinner."',
              [
                '*She sits at no table and passes nobody the salt. You find that you are hungry, and a little heartbroken.*',
                'Everyone asks for the death. Thank you.',
              ],
              'dinner',
            ],
          ],
        },
      ],
      [
        'Wing dust. One puts it on before going up.',
        'It does not do anything. One puts it on before going up.',
        { gift: 'dust' },
      ],
      [
        'Last night I was alone and I kept going. For a minute, perhaps. I scratched my knee and no one saw.',
        'It was a terribly good scratch.',
      ],
      [
        'You never clap.',
        '*You consider your arms. You have a great many. You use all of them.*',
        '*It is some time before the moth can say anything at all.*',
      ],
      [
        'I do not know which voice is mine. This one is from a play. So is this one.',
        '*She coughs.*',
        'I think that was me. Did you hear? I think the cough was me.',
      ],
      [
        'I have written a part. It is a person who sits by the sea and is not looked at.',
        'I rehearse when you are all asleep. Do not come.',
        '*You do not come. You are told it goes very well.*',
      ],
      [
        '*She is mending the curtain. She does not look up.*',
        'Hello.',
        '*She goes on sewing for quite some time before she remembers to be anybody.*',
      ],
    ],
    small: [
      'Do go on standing there. You are lighting me beautifully.',
      'I was going to sigh. Were you busy?',
      'That was a pause. I do them myself.',
      'Matinee is at low tide. So is everything.',
      'Look away for a moment. No! Not that long.',
    ],
    cut: ['Bravo. Again, and this time mean somebody.', 'Swords down in the wings, please.'],
    on: {
      back: [
        'You ate me in the second act. People do not usually come up on the stage.',
        'You were very good. You were terrifying. Sit further back.',
      ],
      died: ['I saw your death. A little rushed.', 'Fall as if there were a chair there, and then there is not.'],
      clean: ['No falls? No blood? Darling, what did they watch?'],
      ate: { any: ['There is a gap in the front row.', 'I have been playing to it. It does not laugh in any of the places.'] },
      blade: {},
      end: {
        eater: ['A one-person show. Very long. Nobody in the house.', 'I know that show. Let me take your coat.'],
        school: ['I teach entrances. The exits they pick up on their own.'],
        between: [
          'An ambiguous ending! They will argue about it on the way home. That is the best thing they can do on the way home.',
        ],
      },
      full: ['A full house.', '*She has forgotten her line, and does not look as if she minds.*'],
    },
  },
};
// anybody new who has no lines written yet still has the manners to say something
export const PLAIN = {
  here: 'Somebody new has come down to the water',
  steps: [
    ['*They look at the sea. They look at you.*', 'It is bigger than I was told.'],
    ['I have been given a place to sleep. It is dry. I lay and listened to it being dry.'],
    ['I thought there would be a test.', '*They seem to be looking for the test.*'],
    ['You could have done it, you know. I would have.', 'I think about that. Not all the time. In the afternoons.'],
  ],
  small: ['Good morning.', 'The water is in.', 'I am all right here.'],
  cut: ['Is it starting again?', 'Oh. Practice.'],
  on: {
    back: ['You ate me, the last time.', 'I would like us to begin again from before that.'],
    died: ['You have sand all down you. Were you pushed?'],
    clean: ['You came down on your feet. All of them.'],
    ate: { any: ['There is somebody missing. I had only just learned the name.'] },
    blade: {},
    end: {},
    full: ['It is loud here. I keep not minding.'],
  },
};
export const talkOf = (k) => TALK[k] || PLAIN;

// Things that happen between them. Each waits for everyone in it to be home, and for the ones before it.
// Lines are [who, text]; who may be 'reed', 'thread2', 'puppet2' (the hand), or '' for nobody.
export const MOMENTS = [
  {
    id: 'reed-abbot-1',
    who: ['reed', 'abbot'],
    lines: [
      ['abbot', 'You are standing in my light.'],
      ['reed', 'I was here first.'],
      ['abbot', 'I am three hundred years old.'],
      ['reed', 'Then you should know how to move.'],
    ],
  },
  {
    id: 'reed-abbot-2',
    need: 'reed-abbot-1',
    who: ['reed', 'abbot'],
    lines: [
      ['abbot', 'How do you do it? The one leg.'],
      ['reed', 'How do you do it? The sitting.'],
      ['', 'They look at each other’s legs with some suspicion.'],
    ],
  },
  {
    id: 'reed-abbot-3',
    need: 'reed-abbot-2',
    who: ['abbot', 'reed'],
    lines: [
      ['', 'The Abbot has one leg off the sand. It has taken him all afternoon.'],
      ['reed', 'Good.'],
      ['abbot', 'There are seven others.'],
      ['reed', 'One at a time.'],
    ],
  },
  {
    id: 'cook-first-1',
    who: ['first', 'cook'],
    lines: [
      ['cook', 'You have not touched it.'],
      ['first', 'I do not eat.'],
      ['cook', 'Everybody eats.'],
      ['first', 'I ate everybody.'],
      ['cook', 'Well. There is nobody in this one. It is turnip.'],
    ],
  },
  {
    id: 'cook-first-2',
    need: 'cook-first-1',
    who: ['first', 'cook'],
    lines: [
      ['first', 'How much is one bowl?'],
      ['cook', 'One bowl.'],
      ['first', 'And then what happens?'],
      ['cook', 'Then you have had a bowl.'],
      ['', 'It turns the spoon over, looking for the trick.'],
    ],
  },
  {
    id: 'cook-first-3',
    need: 'cook-first-2',
    who: ['first', 'cook'],
    lines: [
      ['', 'The bowl is empty. They are both looking at it.'],
      ['first', 'I stopped.'],
      ['cook', 'You did.'],
      ['first', 'There was more, and I stopped.'],
      ['', 'Auntie Salt goes to see to the fire, which is fine.'],
    ],
  },
  {
    id: 'puppet-lamp-1',
    who: ['lamp', 'puppet'],
    lines: [
      ['puppet', 'How do you stay UP?'],
      ['lamp', 'How do you come down?'],
      ['puppet', 'I just fall over!'],
      ['', 'The lantern thinks about this for a long time.'],
    ],
  },
  {
    id: 'puppet-lamp-2',
    need: 'puppet-lamp-1',
    who: ['lamp', 'puppet'],
    lines: [
      ['puppet', 'You do it like THIS!'],
      ['', 'He falls over.'],
      ['lamp', 'And does it not hurt?'],
      ['puppet', 'It does! And then you are down!'],
    ],
  },
  {
    id: 'puppet-lamp-3',
    need: 'puppet-lamp-2',
    who: ['lamp', 'puppet'],
    when: (c) => c.steps('lamp') >= 6,
    lines: [
      ['', 'They are both on the sand. One of them is mostly robe and one of them is mostly knees.'],
      ['lamp', 'What do we do now?'],
      ['puppet', 'This is it! This is the whole thing!'],
    ],
  },
  {
    id: 'cook-abbot-1',
    who: ['cook', 'abbot'],
    lines: [
      ['abbot', 'Your soup has got into my crack.'],
      ['cook', 'That is where it is supposed to go.'],
      ['abbot', 'It is warm in there.'],
      ['cook', 'Yes.'],
      ['abbot', 'It has never been warm in there.'],
    ],
  },
  {
    id: 'cook-abbot-2',
    need: 'cook-abbot-1',
    who: ['cook', 'abbot'],
    lines: [
      ['cook', 'You are humming.'],
      ['abbot', 'It is the wind. I only hold the hole.'],
      ['cook', 'Well, do the other bit. The bit from Tuesday.'],
      ['', 'He does the bit from Tuesday. She stirs in time to it and would deny it.'],
    ],
  },
  {
    id: 'puppet-reed-1',
    who: ['puppet', 'reed'],
    lines: [
      ['reed', 'Stop. What is that foot doing?'],
      ['puppet', 'Nothing!'],
      ['reed', 'It is doing something.'],
      ['', 'They all look at the foot.'],
      ['puppet2', 'It does that, dear.'],
    ],
  },
  {
    id: 'puppet-reed-2',
    need: 'puppet-reed-1',
    who: ['puppet', 'reed'],
    lines: [
      ['puppet', 'Mother Reed says I have a back foot! I have had it all this TIME!'],
      ['reed', 'I said: you have a foot, and it is at the back.'],
      ['puppet', 'HER VERY WORDS!'],
    ],
  },
  {
    id: 'thread-lamp-1',
    who: ['lamp', 'thread'],
    lines: [
      ['thread', 'Which of us is taller?'],
      ['lamp', 'From up here, neither.'],
      ['thread2', 'You could come down and check.'],
      ['lamp', 'I know what you are doing.'],
    ],
  },
  {
    id: 'thread-lamp-2',
    need: 'thread-lamp-1',
    who: ['thread', 'lamp'],
    lines: [
      ['thread', 'We used to hold hands at night, so that nobody drifted off.'],
      ['lamp', 'I could leave the light on for you.'],
      ['thread2', 'No. We were going to show you how.'],
    ],
  },
  {
    id: 'thread-puppet-1',
    who: ['thread', 'puppet'],
    lines: [
      ['puppet2', 'Could you use some string, dear? It is good string. It has only ever been used for the one thing.'],
      ['thread', 'What would we make?'],
      ['puppet2', 'Something he can take off.'],
    ],
  },
  {
    id: 'thread-puppet-2',
    need: 'thread-puppet-1',
    who: ['puppet', 'thread'],
    lines: [
      ['', 'Little Marrow has a scarf. It is pink, and very long, and he is standing on it.'],
      ['puppet', 'I can take it OFF! Look! It is off!'],
      ['', 'He puts it on again at once.'],
      ['thread2', 'We made that. I did the under.'],
    ],
  },
  {
    id: 'reed-first-1',
    who: ['first', 'reed'],
    lines: [
      ['reed', 'You had one of mine. Before this one. She went up the stair.'],
      ['first', 'She hated eels. She was frightened of a door.'],
      ['', 'Mother Reed does not say anything for some time.'],
      ['reed', 'Which door?'],
    ],
  },
  {
    id: 'reed-first-2',
    need: 'reed-first-1',
    who: ['first', 'reed'],
    lines: [
      ['reed', 'Tell me another one.'],
      ['first', 'She could whistle, but only breathing in.'],
      ['reed', 'Yes. It was horrible.'],
      ['reed', 'Tell me another one.'],
    ],
  },
  {
    id: 'reed-cook-1',
    who: ['cook', 'reed'],
    lines: [
      ['reed', 'Too much salt.'],
      ['cook', 'You have not tasted it.'],
      ['reed', 'I could hear you putting it in.'],
    ],
  },
  {
    id: 'cook-puppet-1',
    who: ['cook', 'puppet'],
    lines: [
      ['cook', 'Where does it go, when you eat it?'],
      ['puppet', 'Down my leg!'],
      ['', 'She tips him up and gets most of it back.'],
    ],
  },
  {
    id: 'abbot-thread-1',
    who: ['abbot', 'thread'],
    lines: [
      ['thread', 'Do you hum in your sleep?'],
      ['abbot', 'I do not sleep. I hum.'],
      ['thread', 'One of us likes it.'],
      ['thread2', 'One of us has moved.'],
    ],
  },
  {
    id: 'first-lamp-1',
    who: ['first', 'lamp'],
    lines: [
      ['first', 'I could see you, from the top. Every night. One light.'],
      ['lamp', 'I thought there was nobody up there.'],
      ['first', 'So did I.'],
    ],
  },
  {
    id: 'first-puppet-1',
    who: ['first', 'puppet'],
    lines: [
      ['puppet', 'Did you really eat EVERYBODY?'],
      ['first', 'Nearly.'],
      ['puppet', 'Would you eat me?'],
      ['first', 'You are made of wood.'],
      ['puppet', 'So is a SPOON!'],
      ['', 'It makes a noise. It looks round to see who made it. It was laughing.'],
    ],
  },
  {
    id: 'first-abbot-1',
    who: ['abbot', 'first'],
    lines: [
      ['first', 'You said sorry to somebody. How is it done?'],
      ['abbot', 'You say it, and then you do not say anything else.'],
      ['first', 'And then?'],
      ['abbot', 'That is the difficult part.'],
    ],
  },
  {
    id: 'supper',
    need: 'cook-abbot-1',
    who: ['cook', 'reed', 'abbot'],
    lines: [
      ['cook', 'Sit.'],
      ['abbot', 'I am sitting.'],
      ['cook', 'Not you.'],
      ['reed', 'No.'],
      ['', 'She balances the bowl on the end of the raised foot. It stays there. Nobody mentions it for the whole meal.'],
    ],
  },
  {
    id: 'hide',
    who: ['thread', 'puppet', 'lamp'],
    need: 'thread-lamp-1',
    lines: [
      ['puppet', 'You have to HIDE!'],
      ['lamp', 'I am a lantern.'],
      ['thread2', 'We have hidden.'],
      ['thread', 'No, we have not.'],
      ['puppet', 'FOUND YOU!'],
    ],
  },
  {
    id: 'table',
    need: 'cook-first-3',
    who: ['cook', 'first', 'puppet'],
    lines: [
      ['puppet', 'I am laying the table! There is no table! I am laying the sand!'],
      ['cook', 'How many?'],
      ['puppet', 'Everybody, and one for the hand, and one for nobody!'],
      ['first', 'Why one for nobody?'],
      ['puppet', 'In case they come!'],
    ],
  },
  {
    id: 'toad-moth-1',
    who: ['moth', 'toad'],
    lines: [
      ['moth', 'I have been performing at you for an hour.'],
      ['', 'The toad breathes in. The toad breathes out.'],
      ['toad', 'Go on.'],
    ],
  },
  {
    id: 'toad-moth-2',
    need: 'toad-moth-1',
    who: ['moth', 'toad'],
    lines: [
      ['moth', 'And what did you make of the ending?'],
      ['toad', 'Has it ended?'],
      ['', 'The moth sits down, quite suddenly, on the edge of the stage.'],
      ['moth', 'That is the best notice I have ever had.'],
    ],
  },
  {
    id: 'toad-reed-1',
    who: ['toad', 'reed'],
    lines: [
      ['', 'They are having a contest. It is not clear what kind.'],
      ['reed', 'You blinked.'],
      ['toad', 'That was last week’s.'],
    ],
  },
  {
    id: 'toad-reed-2',
    need: 'toad-reed-1',
    who: ['toad', 'reed'],
    lines: [
      ['reed', 'I am only standing because you are sitting.'],
      ['toad', 'I am only sitting because you are standing.'],
      ['', 'They consider this. Nobody moves. It is the closest thing either of them has to a dance.'],
    ],
  },
  {
    id: 'toad-abbot-1',
    who: ['toad', 'abbot'],
    lines: [
      ['abbot', 'I would like to confess something to a judge. It is about some oil.'],
      ['', 'The sun goes down on them, and comes up.'],
      ['toad', 'Dismissed.'],
      ['abbot', 'I had not told you yet.'],
      ['toad', 'You told me all night.'],
    ],
  },
  {
    id: 'toad-cook-1',
    who: ['toad', 'cook'],
    lines: [
      ['cook', 'You have had that bowl since morning.'],
      ['toad', 'It was too hot.'],
      ['cook', 'It is stone cold.'],
      ['toad', 'Now it is too cold.'],
      ['', 'The toad waits. The sun comes slowly round onto the bowl.'],
    ],
  },
  {
    id: 'moth-puppet-1',
    who: ['moth', 'puppet'],
    lines: [
      ['moth', 'And here you pretend to fall.'],
      ['puppet', 'I do not have to pretend!'],
      ['moth', 'No. You do not, do you. Look at him. That would take me years.'],
    ],
  },
  {
    id: 'moth-puppet-2',
    need: 'moth-puppet-1',
    who: ['moth', 'puppet'],
    lines: [
      ['', 'There is a play. The brave swordsman is played by the moth. The moth is played by Little Marrow.'],
      ['puppet', 'Oh! Are you LOOKING? Good!'],
      ['moth', 'I do not sound like that.'],
      ['puppet2', 'You do, dear.'],
    ],
  },
  {
    id: 'moth-lamp-1',
    who: ['moth', 'lamp'],
    lines: [
      ['moth', 'Please do not do that.'],
      ['lamp', 'Do what?'],
      ['moth', 'Glow.'],
      ['', 'She has come one step closer, and does not seem to know.'],
    ],
  },
  {
    id: 'moth-lamp-2',
    need: 'moth-lamp-1',
    who: ['moth', 'lamp'],
    lines: [
      ['lamp', 'I could turn it down.'],
      ['moth', 'No. I have decided to stand here. It is different if you decide.'],
    ],
  },
  ...MORE,
  ...SKYMOMENTS,
];

// ------------------------------------------------------------------ what the shore remembers
export const blank = () => ({ v: 1, day: 0, hunts: 0, home: {}, seen: {}, said: {}, mem: {}, gift: null, last: null, stir: 1 });
export const isMaster = (k) => !!MASTERS[k];
// The rule: whatever you did to them most recently is what they are. Spare somebody and they come to live here;
// eat them on a later hunt and they are gone until you spare them again.
// Saves from before the shore only have totals, so there a tie goes to being alive.
export function isHome(S, led, k) {
  if (!isMaster(k)) return false;
  if (S.home[k] != null) return !!S.home[k];
  const r = led.m && led.m[k];
  return !!r && r.spared > 0 && r.spared >= r.ate;
}
export const isGone = (S, led, k) => isMaster(k) && !!(led.m && led.m[k] && led.m[k].ate) && !isHome(S, led, k);
export const homes = (S, led) => Object.keys(MASTERS).filter((k) => isHome(S, led, k));
// called at the moment you choose. returns whether anything about the shore changed
export function note(S, led, k, eat) {
  const was = isHome(S, led, k);
  S.home[k] = eat ? 0 : 1;
  S.stir = 1;
  const L = S.tale || (S.tale = { eaten: [], spared: [], lost: [] });
  L[eat ? 'eaten' : 'spared'].push(k);
  if (eat && was) L.lost.push(k);
  return was !== !eat;
}
export function began(S) {
  S.hunts++;
  S.stir = 1;
  S.tale = { eaten: [], spared: [], lost: [] };
}
// called each time you come down to the water. a day passes only if you have been somewhere
export function arrive(S, o = {}) {
  if (!S.stir && S.day) return false;
  const T = S.tale || { eaten: [], spared: [], lost: [] };
  S.day++;
  S.stir = 0;
  S.last = { ...T, deaths: o.deaths || 0, end: o.end || null, floor: o.floor ?? 0, rush: !!o.rush };
  if (o.student) S.student = o.student;
  // a hunt you walked out of half way carries on, so its story does too
  if (o.end || o.rush) S.tale = { eaten: [], spared: [], lost: [] };
  else S.tale = { ...T, lost: [] };
  return true;
}
const mem = (S, k) => S.said[k] || (S.said[k] = { s: [], on: {}, day: 0, rday: 0, small: 0 });
// o.more: what growth.js adds to all this (see voices there). Without it everybody still has everything written above
export function context(S, led, o = {}) {
  const H = homes(S, led);
  return {
    S,
    home: H,
    n: H.length,
    is: (k) => H.includes(k),
    steps: (k) => ((S.said[k] || {}).s || []).length,
    last: S.last || { eaten: [], spared: [], lost: [], deaths: 0 },
    led,
    ends: o.ends || {},
    blade: o.blade || led.blade,
    mem: S.mem,
    more: o.more || null,
    air: o.air || shoreAir(S.day),
    done: (k) => ((S.said[k] || {}).s || []).length >= talkOf(k).steps.length - 1,
  };
}
// Something they have noticed about you, if there is anything they have not already said.
function reaction(c, k) {
  const T = talkOf(k).on,
    M = mem(c.S, k),
    r = (c.led.m && c.led.m[k]) || { ate: 0, spared: 0 },
    done = (id) => M.on[id],
    L = c.last;
  if (r.ate && M.on.back !== r.ate && T.back) return ['back', T.back, r.ate];
  for (const q of L.lost || [])
    if (q !== k && !c.is(q) && M.on['ate' + q] !== c.S.day) {
      const t = T.ate[q] || (done('ateany' + c.S.day) ? null : T.ate.any);
      if (t && !(T.ate[q] && done('ate' + q))) return [T.ate[q] ? 'ate' + q : 'ateany' + c.S.day, t, c.S.day];
    }
  if (L.end && T.end[L.end] && !done('end' + L.end)) return ['end' + L.end, T.end[L.end], 1];
  if (T.blade[c.blade] && !done('blade' + c.blade)) return ['blade' + c.blade, T.blade[c.blade], 1];
  if (L.deaths >= 3 && !done('died')) return ['died', T.died, 1];
  if (L.end && !L.deaths && !done('clean')) return ['clean', T.clean, 1];
  if (c.n >= 6 && !done('full')) return ['full', T.full, 1];
  return null;
}
function nextStep(c, k) {
  const T = talkOf(k),
    M = mem(c.S, k);
  if (M.day === c.S.day) return null;
  for (let i = 0; i < T.steps.length; i++) {
    if (M.s.includes(i)) continue;
    const s = T.steps[i],
      L = Array.isArray(s) ? s : s.say;
    // your arms are full, or it is not the day for it
    if ((L.some((l) => l.gift) && c.S.gift) || (s.if && !s.if(c))) continue;
    return [i, L];
  }
  return null;
}
// has this person got something to say that they have not said?
export const waiting = (c, k) => {
  const M = mem(c.S, k);
  return (
    (M.rday !== c.S.day && !!reaction(c, k)) || !!nextStep(c, k) || (!!c.more && (c.more.waiting(c, k) || c.more.more(c, k)))
  );
};
const giftOf = (k) => Object.keys(GIFTS).find((g) => GIFTS[g].from === k);
// the next conversation with k. marks it as said.
export function talk(c, k) {
  const M = mem(c.S, k),
    T = talkOf(k);
  if (M.rday !== c.S.day) {
    const r = reaction(c, k);
    if (r) {
      M.on[r[0]] = r[2];
      M.rday = c.S.day;
      return { kind: 'on', id: r[0], lines: r[1] };
    }
  }
  // nobody asks you for anything the first time they meet you
  const x = M.s.length && c.more && c.more.soon(c, k);
  if (x) return x;
  const s = nextStep(c, k);
  if (s) {
    M.s.push(s[0]);
    M.day = c.S.day;
    return { kind: 'step', id: s[0], lines: s[1] };
  }
  const y = c.more && M.day !== c.S.day && c.more.later(c, k);
  if (y) return y;
  // once they have given you something, they are the kind of person who does, now and then
  const g = giftOf(k);
  if (g && !c.S.gift && M.gave && c.S.day - M.gave >= 4 && c.S.day - (c.S.gave || 0) >= 3)
    return { kind: 'gift', lines: [...again(k), { gift: g }] };
  M.small++;
  return { kind: 'small', lines: today(c, k, T.small) };
}
const AGAIN = {
  reed: ['Another one fell off. I am not going bald. I am being generous with the floor.'],
  abbot: ['I found the piece that goes next to the other piece.'],
  cook: ['LATER.'],
  thread: ['We had string left over.', '2:We did not. I undid something.'],
  puppet: ['It is my other knee! Do not worry! I have a third idea!'],
  lamp: ['There is always more wick than you think.'],
  first: ['I found another one in my other cheek.'],
  toad: ['Exhibit five.', 'It is the same pebble. New case.'],
  moth: ['You have an entrance to make. Hold still.'],
};
const again = (k) => AGAIN[k] || ['Take this. I have two.'];
export function give(c, k, id) {
  mem(c.S, k).gave = c.S.gave = c.S.day;
  c.S.gift = id;
}
export const cutLine = (k, n) => talkOf(k).cut[n % talkOf(k).cut.length];
// the one thing happening between people today, if anything is
export function moment(c) {
  const S = c.S,
    ALL = c.more ? [...MOMENTS, ...c.more.moments] : MOMENTS,
    today = ALL.find((m) => S.seen[m.id] === S.day);
  if (c.more) c.more.ready(c);
  if (today) return today.who.every((k) => c.is(k)) ? { m: today, done: true } : null;
  const L = ALL.filter(
    (m) =>
      !S.seen[m.id] &&
      (!m.if || m.if(c)) &&
      m.who.every((k) => c.is(k) && c.steps(k) > 0) &&
      (!m.need || S.seen[m.need]) &&
      (!m.when || m.when(c)),
  );
  if (!L.length) return null;
  // whoever has gone longest without company
  const age = (m) =>
    Math.max(0, ...ALL.filter((q) => S.seen[q.id] && q.who.some((k) => m.who.includes(k))).map((q) => S.seen[q.id]));
  L.sort((a, b) => age(a) - age(b));
  return { m: L[0], done: false };
}
export function saw(S, id) {
  S.seen[id] = S.day;
}
export function placeName(c) {
  if (c.ends.school) return 'The School of the Tide';
  return ['The shore', 'The shore', 'The shore', 'Several people', 'Several people', 'Nearly a village'][Math.min(5, c.n)];
}
