// The people who live on the shore, each with a story in three or four parts. Words and rules, no DOM.
// A part:  r       how far along the whole story has to be (rank in tale.js: 1 the student, 2 the chair, 3 high water, 4 one side answered, 5 the night)
//          say     what is said, in the format of shoretalk.js. An answer may carry a word, and the word is kept: ['label', [lines], 'word']
//          do      what they want done. { carry, f, left }: take it up and leave it on floor f. { fetch, f, left }: find it there and bring it.
//                  { fight, ... }: here, on the sand, now. { cuts: n }: make the drowned cut next to them, n times
//          back    what they say when it has been done        won, lost   the same, for a fight. Losing is allowed and counts
//          end     how it stays: a word, or a function of the words that were kept. taleshore.js builds what is left standing
// One part a day between everybody, two once the water has risen. Pell does not wait its turn on the last night.
import { MASTERS } from './data.js';
const has = Object.hasOwn;

// what each of them saw go by, the first time you ask. One for each seat on the stair
export const TRACE = {
  reed: 'The one with the whistle went past me years ago. I said: back foot. She had already gone.',
  toad: 'There was a girl with a whistle. She asked me something. I was about to answer.',
  abbot: 'She asked if there was another way up. One that did not have a door in it.',
  cook: 'She took a loaf for two, that one with the whistle. She said there would be somebody along after her.',
  thread: 'She gave us one end of a string to hold. We still have it. It goes up.',
  puppet: 'The whistle lady held my HAND! It was shaking! It was not mine that was shaking!',
  lamp: 'She wanted a light, to see a door by. I gave her a small one. It went up. Then it went out.',
  moth: 'She stood in my wings for an hour, being brave. I have used it in everything since.',
};

const go = (yes, no = '"Not today."') => ({ go: [yes, no] });
export const ARCS = {
  // ------------------------------------------------------------ the student's teacher
  reed: [
    {
      r: 1,
      say: [
        'That is her writing.',
        '*She is standing over the sand on one leg, so as not to tread on it.*',
        'She always leaned on the last letter, as if it might get away.',
        {
          ask: [
            ['"Who had the whistle?"', ['The one before her. I told that one she was ready.', 'She was. It is not the same as being told the truth.'], 'asked'],
            ['Say nothing', ['No.', '*She looks at it until the sea has had most of it.*'], 'quiet'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'She was frightened of a door. I said that it was only a door.',
        'I have never seen it. I said it from down here, in the warm.',
        '*She pulls out a feather. It does not fall out. She pulls it.*',
        'Take that to the top, and leave it behind the chair. Then part of me will have been.',
      ],
      do: { carry: 'A long red feather', f: 4, left: 'You put the feather down behind the chair. It rolls over, and points.' },
      back: ['You left it.', '*She puts her weight on the other leg, and seems surprised at how much of it there is.*', 'Good. Now I have been.'],
    },
    {
      r: 4,
      say: [
        'I have stood on one leg for a hundred years. It was a good argument.',
        'I would like to find out how I fight with both.',
        go('"Both, then."'),
      ],
      do: { fight: ['reed'], hard: 0.5, name: 'Both feet', sub: 'She has not done this before either' },
      won: ['*She is sitting down in the water. It was not on purpose.*', 'So that is what it is like. It is much further to fall.', 'Again tomorrow.'],
      lost: ['Both feet. The whole time.', '*She looks at them as if somebody had given them to her.*', 'You dropped your elbow.'],
    },
    {
      r: 5,
      say: [
        '*There is a door standing up in the shallows. It has a frame, and no wall. She has made it out of planks.*',
        'I thought that I should practise.',
        {
          ask: [
            ['Go through it with her', ['*On the other side there is the rest of the beach.*', 'Yes. I thought it might be that.'], 'through'],
            ['Hold it open', ['*She goes through by herself, and comes back by herself. It takes most of the evening.*', 'Leave it open.'], 'held'],
          ],
        },
      ],
      end: 'door',
    },
  ],
  // ------------------------------------------------------------ the judge
  toad: [
    {
      r: 2,
      say: [
        'I am ready to begin your case.',
        '*You wait.*',
        'We need a jury. It should be somebody with no opinion of you.',
        {
          ask: [
            ['"The crab."', ['It says that it has several opinions, but they are all about its left side.', 'Sworn.'], 'crab'],
            ['"The fly."', ['*The fly thinks about it from the other nostril.*', 'It says that it will be fair, but not for long. Sworn.'], 'fly'],
            ['"The sea."', ['*You both listen to it.*', 'It keeps changing its mind. It will do very well. Sworn.'], 'sea'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'Somebody has to be told that there is a trial. That is the law. It does not say who.',
        '*He holds out a notice. It has been folded so many times that it is nearly round.*',
        'Put it up on the second floor. Somebody will come past.',
      ],
      do: { carry: 'A notice, folded', f: 1, left: 'You pin the notice up in the abbey. Somebody has already drawn a fly on it.' },
      back: ['Did anybody come?', '*You tell him that nobody came.*', 'Nobody. Good. It is always the first to arrive.'],
    },
    {
      r: 4,
      say: [
        'The jury cannot agree. It is asleep.',
        'There is an older way. We hit each other, and whoever is left was right.',
        'I have never liked it. It is so quick.',
        go('"I will be right, then."'),
      ],
      do: { fight: ['toad'], hard: 0.5, name: 'The older way', sub: 'Whoever is left was right' },
      won: ['*He lies on his back and looks at the sky for some time.*', 'You were right.', 'What about, we shall have to look up.'],
      lost: ['I was right.', '*He is not as pleased as you would expect.*', 'I had rather hoped that it was you.'],
    },
    {
      r: 5,
      say: [
        '*There is something scratched on the stone in front of him. He has his hand over it.*',
        'I find.',
        '*You wait. The tide goes out.*',
        'That is all of it. I find. I had never got as far as that before.',
        {
          ask: [
            ['"Find what?"', ['All of it, I should think. Come back tomorrow and be sorry. It suits you.'], 'guilty'],
            ['"Thank you."', ['*He takes his hand away. The stone says: STAY.*'], 'stay'],
          ],
        },
      ],
      end: (w) => (w.guilty ? 'find' : 'stay'),
    },
  ],
  // ------------------------------------------------------------ the building
  abbot: [
    {
      r: 2,
      say: [
        'Two of the shrimps would like to be married.',
        'I have only ever done funerals. I have been practising not saying the last part.',
        'Should it be long, or short?',
        {
          ask: [
            ['"Long."', ['Yes. They only live three years. I would like them to feel they had got their money’s worth.'], 'long'],
            ['"Short."', ['Yes. They only live three years.'], 'short'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'There is a bell in the abbey no bigger than your thumb. It was for waking one novice at a time.',
        'It is in the wall on the second floor, if they have not found it. I would like it for the day.',
      ],
      do: { fetch: 'A very small bell', f: 1, left: 'It is in the wall, behind a candle. It is still warm.' },
      back: ['*He holds it up to the crack, and rings it. Something inside him cheers.*', 'They say that it is deafening. They are delighted.'],
    },
    {
      r: 4,
      say: [
        'It is today. There is only one thing left. Somebody has to object.',
        'It is traditional. Nobody likes to ask.',
        '*He is already getting up. It takes a while.*',
        go('"I object."'),
      ],
      do: { fight: ['abbot'], hard: 0.4, name: 'An objection', sub: 'It is traditional' },
      won: ['*There is a silence. Then a very small voice says that it will, in spite of everything.*', 'Thank you. That was very moving. Could you find my other foot?'],
      lost: ['Overruled.', '*From inside him comes the sound of somebody throwing rice. It is sand.*', 'You objected beautifully.'],
    },
    {
      r: 5,
      say: [
        '*There is a curtain across the crack.*',
        'They have asked for some privacy. I said that I would look at the sea for a week.',
        'I have done four days. It is a very good sea.',
        'They have named the first one after you. It is called Somebody With Arms.',
      ],
      end: 'bell',
    },
  ],
  // ------------------------------------------------------------ the pot
  cook: [
    {
      r: 2,
      say: [
        'I have never had a day off.',
        'I am not complaining. I am telling you how many there have been.',
        {
          ask: [
            ['"Have one."', ['And who would do this?', '*She points at the pot with everything she has. You point at yourself, with rather more.*', 'Hm.'], 'offer'],
            ['"What would you do?"', ['Sit down, I suppose. I have seen it done.'], 'sit'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'I am going to go and stand over there.',
        'It wants stirring, and they will come. They always come, when it smells like that.',
        'Do not let them have it before it is ready.',
        go('Take the spoon'),
      ],
      do: { fight: [['skit', 'skit'], ['spear', 'skit'], ['clam', 'shell']], hard: 0, name: 'Minding the pot', sub: 'It is not ready' },
      won: ['*She has a spoonful. She has another.*', 'It is burnt on one side.', 'It is the side that I would have burnt it on.'],
      lost: ['They have had the lot.', '*She looks at all the very small, very full people lying on the sand.*', 'Well. That is what it is for.'],
    },
    {
      r: 4,
      say: [
        'I went and looked at the other side of the island. It is the same sea. I enjoyed it very much.',
        'Now. Nobody ever cooks for whoever is up there. Take this to the fourth floor.',
        'Do not lift the lid. Do not look at me like that.',
      ],
      do: { carry: 'A covered dish', f: 3, left: 'You leave the dish where it is darkest. When you look round, the lid is off.' },
      back: ['*The dish is back already. It has been washed up, with a very small cloth.*', 'Somebody up there has manners.'],
    },
    {
      r: 5,
      say: [
        '*There is a sign on the pot. It says: BACK SOON. She is sitting next to it.*',
        'I am not here.',
        {
          ask: [
            ['Sit down as well', ['Then who is going to', '*She stops. You both look at the pot. It goes on perfectly well without either of you.*'], 'sat'],
            ['"Is there any left?"', ['Get it yourself.', '*She says it as if she had been saving it for forty years.*'], 'self'],
          ],
        },
      ],
      end: 'sign',
    },
  ],
  // ------------------------------------------------------------ the two of them
  thread: [
    {
      r: 2,
      say: [
        'We have never hit each other.',
        '2:It has never come up.',
        'No.',
        '2:It came up just then.',
        {
          ask: [
            ['"Do you want to?"', ['No.', '2:Yes.', '*It is the quietest that it has ever been on this beach.*'], 'want'],
            ['"Do not."', ['We would not.', '2:We might.'], 'dont'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        '2:I would like somebody to practise on. By myself.',
        'I am only here to hold the coat.',
        '2:It is the same coat.',
        go('"On me, then."'),
      ],
      do: { fight: ['half', 'half'], hard: 0.6, name: 'One at a time', sub: 'One of them is only holding the coat' },
      won: ['2:I was going to go left.', 'You always go left.', '2:I know. I was going to do it on purpose.'],
      lost: ['2:I won.', '*She says it to the other one first.*', 'I know. I was watching. I did not do anything. It was awful.'],
    },
    {
      r: 4,
      say: [
        '*One of them has a black eye. The other one has the same eye.*',
        'We had it. The fight.',
        '2:Nobody won.',
        'I said sorry first.',
        '2:I said it at the same time.',
        'I know. I was so cross.',
      ],
    },
    {
      r: 5,
      say: [
        '*There are two tents, with a string between them, and a cup at each end.*',
        'It is so that we can talk.',
        '2:It is four feet.',
        {
          ask: [
            ['Pull the string', ['2:There is somebody at the door!', '*She has never had a door.*'], 'pulled'],
            ['Leave them to it', ['*You can hear them until it gets dark. Neither of them is finishing anything.*'], 'left'],
          ],
        },
      ],
      end: 'cups',
    },
  ],
  // ------------------------------------------------------------ the brave swordsman
  puppet: [
    {
      r: 1,
      say: [
        'I was at the TOP of that! But I was carried! It does not COUNT if you are carried!',
        '2:He would like to walk up it, dear. By himself. I have said that we will see.',
        {
          ask: [
            ['"Start with one step."', ['ONE!', '*He goes and stands on it. He waves. He falls off.*'], 'one'],
            ['"Why go up?"', ['So I can come DOWN!', '2:He has thought about it more than I have, dear.'], 'down'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'I have done NINE! I have gone up nine and I have come down nine! Some of them on my FEET!',
        'Take my bow, and put it where the first floor is! Then I will know what I am LOOKING for!',
      ],
      do: { carry: 'A pink bow', f: 0, left: 'You tie the bow to a reed, low down, where somebody small would see it.' },
      back: ['Is it THERE? Can you SEE it?', '2:You can see it from the ninth step, dear, if somebody holds you up.', '2:Nobody is holding him up.'],
    },
    {
      r: 4,
      say: [
        '2:He got there, dear. Last night. He did not wake anybody.',
        '2:I heard him go. I counted. I sat on my own thumb.',
        'I touched the BOW! And then I had nothing to hold on to! I came down ALL of it! In ONE!',
      ],
    },
    {
      r: 5,
      say: [
        'Will you fight me? Properly? With nobody holding me, and nobody holding YOU?',
        '2:I shall be over there, dear. Behind the rock. Facing the other way.',
        go('"Properly."'),
      ],
      do: { fight: ['puppet'], hard: 0.3, name: 'Just Marrow', sub: 'Nobody is holding him' },
      won: ['I LOST!', '*He is lying on his back with his arms out. You have never seen anybody so happy.*', 'I lost all by MYSELF!'],
      lost: ['*He looks at his sword. He looks at you. He looks at where the strings would be.*', '2:That was him, dear.', '*From behind the rock there is the sound of a very large nose being blown.*'],
      end: 'flag',
    },
  ],
  // ------------------------------------------------------------ the light
  lamp: [
    {
      r: 2,
      say: [
        'There is somebody out there, at night. Three short ones, and then they wait.',
        'I thought that it was a boat. It has been in the same place for a week.',
        {
          ask: [
            ['"Answer it."', ['I have. I said good evening.', '*It is not clear how you say that with a lantern. They show you. It is very clear.*'], 'answer'],
            ['"It could be a trap."', ['It could. They are very bad at it. They keep stopping, to see if I am all right.'], 'trap'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'Something has got in between us. It has a light as well, but it is holding it wrong.',
        'I would go myself. But then who would be the light?',
        go('Go and see'),
      ],
      do: { fight: [['angler'], ['angler', 'jelly']], hard: 0.2, dark: 1, name: 'Somebody holding it wrong', sub: 'You will see the glints' },
      won: ['*Out on the water there are three short flashes, and then a great many, with no gaps in them at all.*', 'They say thank you. They have been saying it for some time.'],
      lost: ['Never mind. You put it off.', '*Out on the water: one long one.*', 'They say that they have been bitten by those too. It is something to have in common.'],
    },
    {
      r: 4,
      say: [
        'I have asked them in. They have never landed. They do not know how far down it is.',
        '*They wait for you to see it.*',
        {
          ask: [
            ['"Go out to them."', ['*They look at the water. It is a great deal of water.*', 'Half way. I could do half way.'], 'half'],
            ['"Wait."', ['Yes. Somebody waited for me. It did not feel like being waited for. It felt like a beach.'], 'wait'],
          ],
        },
      ],
    },
    {
      r: 5,
      say: [
        '*There are two lanterns tonight. One of them is a very long way up.*',
        'They have come in. They are only not coming down yet.',
        'I said, take your time. I said that there is soup.',
        '*The other one flashes, three times. Everybody on the beach waves at it.*',
      ],
      end: 'second',
    },
  ],
  // ------------------------------------------------------------ the theatre
  moth: [
    {
      r: 2,
      say: [
        'I am writing a play about a thing that comes out of the sea, and is hungry.',
        '*You look behind you.*',
        'You, darling. Who should play it?',
        {
          ask: [
            ['"The toad."', ['Too slim.'], 'toad'],
            ['"Somebody small."', ['He has asked if he can be the sea as well. I have said yes. I could not think how to stop him.'], 'small'],
            ['"Me."', ['*She looks at you with her head on one side, as if you were a long way off and getting nearer.*', 'Yes. It would have to be.'], 'me'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'We need something to drown. It is only the first scene, but it sets the tone.',
        'There is a hat of mine on the fourth floor. It has died in everything. Would you?',
      ],
      do: { fetch: 'A hat that has died in everything', f: 3, left: 'The hat is on a hook by itself. It does not look surprised to see you.' },
      back: ['*She throws it into the sea, and watches it go down. She goes to take her own hat off, and she is not wearing one.*', 'It has never been better.'],
    },
    {
      r: 4,
      say: [
        'This is the scene where you fight the last one. I am the last one. I am also the lighting.',
        'Do not let me win. But do not let them see you not let me.',
        go('Take your place'),
      ],
      do: { fight: ['moth'], hard: 0.5, name: 'Opening night', sub: 'She is also the lighting' },
      won: ['*She goes down slowly, so that everybody can see. At the very end she opens one eye, to see how it is going.*', 'It is going very well.'],
      lost: ['*She is standing over you, and has no idea what comes next. It was not written that way.*', 'Stay down. They are crying. I think that I am.'],
    },
    {
      r: 5,
      say: [
        '*There is a notice nailed to the stage. The toad wrote it. It says: Go on.*',
        'They would like to know if the creature goes home at the end.',
        {
          ask: [
            ['"It is home."', ['*She writes it down. She does not say anything. She writes it down again.*'], 'home'],
            ['"It does not know."', ['Then that is how I shall play the sea.'], 'sea'],
          ],
        },
      ],
      end: 'bill',
    },
  ],
  // ------------------------------------------------------------ the one who ate first
  first: [
    {
      r: 3,
      say: [
        'She has gone quiet. The one with the whistle. In me.',
        'I asked her what it was. She says that somebody is writing.',
        '*You both look at the sand.*',
        {
          ask: [
            ['"She came to find her."', ['Yes. I ate the one, and you ate the other. They have never been so close.', '*It puts one arm flat on its own front, and leaves it there.*'], 'near'],
            ['Say nothing', ['No. I would not know what to say either, and I have had forty years.'], 'quiet'],
          ],
        },
      ],
    },
    {
      r: 4,
      say: [
        'I would like to try something. I would like to stop in the middle.',
        'I have never stopped in the middle of anything. You will have to make it difficult.',
        go('"I will."'),
      ],
      do: { fight: ['first'], hard: 0.4, name: 'In the middle', sub: 'It would like to stop' },
      won: ['*It has already stopped. It has been standing there with its arms down for some time.*', 'There. Did you see? I was winning, and I stopped.', '*It was not winning.*'],
      lost: ['*It is standing over you with everything raised. It stays like that. You can hear the sea.*', '*It puts the swords down one at a time, like somebody putting children to bed.*', 'There.'],
    },
    {
      r: 5,
      say: [
        'That door. I had my back to it for forty years. I told people that there was nothing there.',
        'There was a draught. I said that it was me.',
        {
          ask: [
            ['"What is behind it?"', ['I do not know. I was too full to get up and look.'], 'what'],
            ['"You could have said."', ['Yes.', '*It does not say anything else. It is getting very good at that.*'], 'said'],
          ],
        },
      ],
    },
    {
      r: 5,
      say: [
        'I do not want the chair.',
        '*It says it as if it had been carrying it.*',
        {
          ask: [
            ['Burn it', ['*It goes up all at once. It was very dry. Everybody comes over to get warm.*', 'That is the most use it has ever been.'], 'burnt'],
            ['Make a bench of it', ['*You turn it on its side. It takes five people, and they argue. In the end there is room on it for four, if nobody minds.*', 'Nobody minds, says somebody. It moves up.'], 'bench'],
          ],
        },
      ],
      end: (w) => (w.burnt ? 'burnt' : 'bench'),
    },
  ],
  // ------------------------------------------------------------ from along the coast
  horse: [
    {
      r: 4,
      say: [
        'I have got a clock!',
        '*It has no hands.*',
        'It came without! But I know what time it is. It is late!',
        {
          ask: [
            ['"Late for what?"', ['That is the one thing I have never found out. I always get there after.'], 'what'],
            ['"It is early."', ['*She looks at the clock. She looks at you. She sits down, one end and then the other.*', 'Nobody has ever said that to me.'], 'early'],
          ],
        },
      ],
    },
    {
      r: 4,
      say: [
        'I would like to be there first. Once.',
        'You stand here, and I will already have charged.',
        go('Stand there'),
      ],
      do: { fight: ['horse'], hard: 0.3, name: 'On time', sub: 'She has already charged' },
      won: ['I was first!', 'I was first, and THEN I lost! Do you know how rarely one gets them in that order?'],
      lost: ['*She has stopped a hand’s breadth away. She is shaking all over.*', 'I was here. It happened, and I was here.'],
    },
    {
      r: 5,
      say: [
        '*The clock is up on a post. Somebody has painted hands on it. They are actual hands.*',
        'It says ten to. I asked, ten to what? They said, just ten to.',
        'So there is always a bit of time! I had no idea!',
      ],
      end: 'clock',
    },
  ],
  pen: [
    {
      r: 4,
      say: [
        'I have a letter here with no name on the front. I find that I have written to somebody, and I do not know whom.',
        'To whom should I send it?',
        {
          ask: [
            ['"Whoever is lost."', ['*He writes that down. It fits very well on an envelope.*'], 'lost'],
            ['"Whoever finds it."', ['How very forward.', '*He is already licking the stamp.*'], 'finds'],
          ],
        },
      ],
      do: { carry: 'A letter to somebody', f: 2, left: 'You wedge the letter into the weir. By the time you look back, it is not there.' },
      back: ['Has it gone? It has gone.', 'Now one waits. I have always been good at this part. I do not care for it at all.'],
    },
    {
      r: 5,
      say: [
        '*There is an envelope on his desk. He has put a plate over it, and a stone on the plate.*',
        'It came this morning. I have not opened it.',
        '*You move the stone. He lifts the plate. You read it to him, because he has his eyes shut.*',
        '“Dear whoever you are,” it says. “Yes, I was. Not so much now.”',
      ],
      end: 'flagup',
    },
  ],
  house: [
    {
      r: 4,
      say: [
        'There is a book in the hall, for visitors. You put your name, and what you thought of the eggs.',
        'It has been a while. The last one says: “Goodbye.” I never knew if that was about the eggs.',
        {
          ask: [
            ['Sign it', ['*You make a ring of small round marks. It takes up the whole page.*', 'Oh, that is a proper signature. I shall have to get another book.'], 'signed'],
            ['"What did you put?"', ['Me? I live here.', '*The curtain moves.*', 'I suppose I could put that.'], 'she'],
          ],
        },
      ],
    },
    {
      r: 5,
      say: [
        'I have never turned anybody away. Not once. I would like to know that I could.',
        'You come up the path, and you ask for a room. I shall say no.',
        go('Go up the path'),
      ],
      do: { fight: ['house'], hard: 0.3, name: 'No vacancies', sub: 'She would like to know that she could' },
      won: ['You got in.', '*There is a very small bed made up. There is a hot stone in it.*', 'I knew that you would. I had put the stone in before we started.'],
      lost: ['I said no! Did you hear me? I said it and I shut the door!', '*The door opens.*', 'You had better come in. You are soaked.'],
      end: 'novac',
    },
  ],
  // ------------------------------------------------------------ Pell, who lived in the scabbard, and was nearest
  pell: [
    {
      r: 3,
      say: [
        'I was passing.',
        '*It is not passing. It has brought a cushion.*',
        'It has started raining. In here. It has been at it since you got to the top.',
        {
          ask: [
            ['"What did she talk about?"', ['The weather, mostly.', 'She used to say the weather so as not to say the other thing. You could always tell. It was very good weather, some days.'], 'asked'],
            ['Move the cushion over', ['*It gets on. It does not say anything. The rain in there gets a little less.*'], 'sat'],
          ],
        },
      ],
    },
    {
      r: 3,
      say: [
        'Would you do the cut? The way she did it. You need not look at me.',
        'I will have my eyes shut. I only ever heard it.',
      ],
      do: { cuts: 3 },
      back: [
        '*Whoosh, and then the bit where she drops it.*',
        'And then she would say, sorry, Pell.',
        '*You say it. It does not sound right. It is mostly beak.*',
        'Yes. That is what it sounded like through the lacquer.',
      ],
    },
    {
      r: 4,
      say: [
        'There was a knock.',
        'That night. Three, on the outside. I thought that it was weather, and I turned over.',
        '*You can both hear the sea.*',
        'It was her. She was under the water, and I was the nearest thing, and she knocked.',
        {
          ask: [
            ['"It was nobody’s fault."', ['No. Nobody has said so too. It came round and sat with me.', 'It is only that it opens from the inside. I was the one who could have.'], 'fault'],
            ['Knock three times', ['*It takes a long time. Then there is a click, and the lid goes up.*', '“Hello,” says Pell. “Is something the matter?”', '*That is all that it had wanted to say.*'], 'knock'],
          ],
        },
      ],
    },
    {
      r: 5,
      say: [
        'I have been after that sword since the day I met you. I do not want it. I have not wanted it since about the third time.',
        'I would like to be hit by it once more. Properly, all of it. It is the only way that I ever met her.',
        go('Draw', '"Give me a minute."'),
      ],
      do: { fight: ['pell'], hard: 0.9, name: 'Pell', sub: 'All of it, this time', tune: 'pelllast' },
      won: ['*It is lying in the sand in two halves, the way a clam does. It is laughing. You had not known that it could.*', 'There she is.'],
      lost: ['*It is standing over you. It holds out the scabbard to help you up.*', 'There she is. You dropped it at the end. You always do.'],
      then: [
        'You are going up again. I can tell. You have got your scarf on.',
        {
          ask: [
            ['"Come with me."', ['Is there a door up there?', '*You nod.*', 'I know about doors. Hold still.', '*It climbs up on to your back and does itself up. It is not heavy. It is humming.*'], 'back'],
            ['"Stay, and mind the place."', ['Somebody ought to. They would leave it open all night.', '*It stops.*', 'I will leave it open all night.'], 'keep'],
          ],
        },
      ],
      end: (w) => (w.back ? 'back' : 'keep'),
    },
    {
      r: 7,
      say: [
        'It has stopped. In here.',
        '*You listen. It has.*',
        'I had got used to it. I keep going to say something, and then there is no weather to say it with.',
        '*So it tells you about her. All of it, from the beginning. It takes until dark.*',
        'And she was always sorry. And I never once said that it was all right.',
        '“It is all right,” says Pell.',
      ],
    },
  ],
}; // prettier-ignore

// ---------------------------------------------------------------- what is kept: T.arc[k] = { i: parts finished, st: '' | 'asked' | 'done', w: words, end, day }
const word = (s) => typeof s === 'string' && s.length < 12;
export function mend(o) {
  const A = {};
  for (const [k, q] of Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {})) {
    if (!has(ARCS, k) || !q || typeof q !== 'object') continue;
    const i = Number.isFinite(q.i) ? Math.max(0, Math.min(ARCS[k].length, q.i | 0)) : 0;
    A[k] = {
      i,
      st: i < ARCS[k].length && ['asked', 'done'].includes(q.st) && ARCS[k][i].do ? q.st : '',
      w: Object.fromEntries(Object.entries(q.w && typeof q.w === 'object' ? q.w : {}).filter(([w, v]) => word(w) && v)),
      end: typeof q.end === 'string' ? q.end : null,
      day: Number.isFinite(q.day) ? q.day : 0,
      n: Number.isFinite(q.n) ? q.n : 0,
    };
  }
  return A;
}
// the bag only ever holds what somebody has asked for and not had
export const mendBag = (L, A) =>
  Object.keys(A)
    .filter((k) => A[k].st === 'asked' && errand(k, A[k].i))
    .sort((a, b) => (Array.isArray(L) ? L.indexOf(a) - L.indexOf(b) : 0));
const errand = (k, i) => {
  const d = (ARCS[k][i] || {}).do;
  return d && (d.carry || d.fetch) ? d : null;
};
export const of = (T, k) => T.arc[k] || { i: 0, st: '', w: {}, end: null, day: 0, n: 0 };
const own = (T, k) => T.arc[k] || (T.arc[k] = { i: 0, st: '', w: {}, end: null, day: 0, n: 0 });
export const endOf = (T, k) => of(T, k).end;
export const moved = (T) => Object.values(T.arc).reduce((a, q) => a + q.i + (q.st ? 0.5 : 0), 0);
export const partOf = (T, k) => ARCS[k][of(T, k).i] || null;

// c: facts, and rank (how far along everything is), day (on the shore), met (k => have they said good morning yet)
// what k has for you today: { part, how: 'say' | 'back' | 'ready' }, or null.   'ready' is a fight you said not today to
export function offer(T, c, k) {
  if (!has(ARCS, k)) return null;
  const q = of(T, k),
    p = partOf(T, k);
  if (!p) return null;
  if (q.st === 'done') return { part: p, how: 'back' };
  if (q.st === 'asked') return p.do.fight ? { part: p, how: 'ready' } : null;
  const hurry = k === 'pell' && c.rank >= 5;
  if (p.r > c.rank || (!hurry && (q.day === c.day || !c.met(k)))) return null;
  if (!hurry && T.day === c.day && T.told >= (c.rank >= 3 ? 2 : 1)) return null;
  return { part: p, how: 'say' };
}
// said: the word that was kept, if an answer carried one
export const keep = (T, k, w) => (own(T, k).w[w] = 1);
// a part has been listened to, all the way or as far as somebody cared to
export function told(T, c, k) {
  const q = own(T, k),
    p = ARCS[k][q.i];
  if (!p || q.st) return;
  if (T.day !== c.day) ((T.day = c.day), (T.told = 0));
  T.told++;
  q.day = c.day;
  if (!p.do) return finish(T, k);
  q.st = 'asked';
  if (errand(k, q.i) && !T.bag.includes(k)) T.bag.push(k);
}
export function finish(T, k) {
  const q = own(T, k),
    p = ARCS[k][q.i];
  if (!p) return;
  if (p.end) q.end = typeof p.end === 'function' ? p.end(q.w) : p.end;
  q.i++;
  q.st = '';
  T.bag = T.bag.filter((b) => b !== k);
}
// it has been done, and they do not know yet
export const did = (T, k) => {
  const q = own(T, k);
  if (q.st === 'asked') q.st = 'done';
};
// you have walked into the first room of floor f. Gives back what there is to say about it
export function floorOf(T, f) {
  const k = T.bag.find((b) => of(T, b).st === 'asked' && errand(b, of(T, b).i).f === f);
  if (!k) return null;
  const d = errand(k, of(T, k).i);
  did(T, k);
  T.bag = T.bag.filter((b) => b !== k);
  return { k, name: d.carry || d.fetch, line: d.left, fetch: !!d.fetch };
}
const NTH = ['first', 'second', 'third', 'fourth', 'top', 'sixth', 'seventh', 'eighth'];
export const item = (T, k) => (errand(k, of(T, k).i) || {}).carry || null;
export function still(k, T) {
  const d = T ? errand(k, of(T, k).i) : ARCS[k].map((p) => p.do).find((q) => q && (q.carry || q.fetch)),
    who = k === 'pell' ? 'Pell' : MASTERS[k].name.replace(/^The /, 'the ');
  return d.carry ? `You are carrying ${lower(d.carry)} for ${who}. It goes on the ${NTH[d.f]} floor.` : `You said that you would look on the ${NTH[d.f]} floor for ${who}: ${lower(d.fetch)}.`;
} // prettier-ignore
const lower = (s) => s[0].toLowerCase() + s.slice(1);
// anybody at all who has something to say today that is not about the weather
export const anyone = (T, c) =>
  Object.keys(ARCS).find((k) => (k === 'pell' || c.home.includes(k)) && c.day != null && offer(T, c, k)) || null;
// Pell is always somewhere. It cannot be eaten, and it has nowhere to go
export function pellState(T, c) {
  const q = (T.arc || {}).pell || { i: 0 };
  void c;
  return { part: q.i, done: q.i >= 4, all: q.i >= ARCS.pell.length };
}
