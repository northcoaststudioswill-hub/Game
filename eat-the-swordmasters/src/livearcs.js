// The stories of the five from above the chair, in the same shape as everybody else's (see the top of talepeople.js). They only come down once the
// way up past the chair is open, so nothing here is asked for before that. Words only.
const go = (yes, no = '"Not today."') => ({ go: [yes, no] });
export const LIVEARCS = {
  // ------------------------------------------------------------ the potter, who has never finished one
  clay: [
    {
      r: 6,
      say: [
        'I have been doing this for four hundred years, and I have never finished one.',
        'I stop when they fall down. It is not the same.',
        'I thought that I might do one, and then be done with it. What should it be?',
        {
          ask: [
            ['"Something small."', ['*He holds up a thumb, and looks at it.*', 'I could do that. I could nearly do that by accident.'], 'small'],
            ['"Something for somebody."', ['Oh.', '*He turns the wheel for a bit with nothing on it.*', 'I had only ever thought of the shape.'], 'gift'],
          ],
        },
      ],
    },
    {
      r: 6,
      say: [
        '*It is a cup. It is standing up all by itself. He is not touching it. He has both hands in the air.*',
        'It wants to go somewhere warm, and be left. I will only go and look.',
        'There is a warm bit behind the light, on the fourth floor. Would you? And do not look either.',
      ],
      do: { carry: 'A cup, still wet', f: 3, left: 'You put the cup in where it is warm. You do not look. You go back, and you look.' },
      back: ['It has cracked.', '*It has come down by itself, on the tide, in two halves. He has got one in each hand.*', 'I did not hear it go. I always used to hear them go.'],
    },
    {
      r: 7,
      say: [
        'There was air in it. That is all that it was. Somebody has to get the air out before you start.',
        'You have to hit it. I have never liked to.',
        go('"Hold still."'),
      ],
      do: { fight: ['clay'], hard: 0.4, name: 'Getting the air out', sub: 'He has never liked to' },
      won: ['*He is quite flat. A bubble comes up, and goes pop.*', 'That has been in there since I was a lad.', 'Do you know, I think that it was a sneeze.'],
      lost: ['*You are both lying down. It is not clear which of you is which.*', 'Well, it is out of one of us.'],
    },
    {
      r: 7,
      say: [
        '*There is a shelf with one cup on it. It has been mended down the middle with something yellow.*',
        'It is meant to be gold. I had not got any gold. It is mustard.',
        'That is it. That one is done.',
        {
          ask: [
            ['Drink out of it', ['*It is a little bit hot, down one side.*', 'It leaks. *He has never looked so happy.* It leaks, and it is DONE.'], 'drank'],
            ['Leave it on the shelf', ['*You both stand there and look at it not falling down.*', 'I keep thinking that I ought to do something. It is a lovely feeling. It is wearing off.'], 'left'],
          ],
        },
      ],
      end: 'mended',
    },
  ],
  // ------------------------------------------------------------ the clock, who would like to be wrong
  clock: [
    {
      r: 6,
      say: [
        'I have it in my diary. Tomorrow: nothing. All day.',
        'I have never had one of those before. I do not know what to wear.',
        {
          ask: [
            ['"Do you want company?"', ['For NOTHING?', '*She writes you in. She writes: and friend.*'], 'friend'],
            ['"You will be very good at it."', ['Do you think so? I have only ever done half of it.'], 'good'],
          ],
        },
      ],
    },
    {
      r: 6,
      say: [
        'There ought to be three of them. Hands. There was a thin one, that never stopped.',
        'I took it off. It was like living with a child.',
        'I would like it back. It is on the first floor, in the reeds. It has been telling everybody that it is a reed.',
      ],
      do: { fetch: 'A thin hand', f: 0, left: 'It is the one that is going round. You take it by the end that is not pointing.' },
      back: ['*It clicks on. It sets off at once.*', 'Oh. Those are seconds. I had forgotten.', 'There are such a LOT of them. Have you all been having these?'],
    },
    {
      r: 7,
      say: [
        'I would like to lose a minute. People talk about it. It sounds so restful.',
        'I cannot do it by myself, dear. I always know where it is.',
        go('"Come here, then."'),
      ],
      do: { fight: ['clock'], hard: 0.4, name: 'Losing a minute', sub: 'She always knows where it is' },
      won: ['*She looks at one hand. She looks at the other.*', 'It is twenty to. It was nineteen minutes to a moment ago. Where did it GO?', '*You both look under things.*'],
      lost: ['I have gained one. *She holds it out.* I do not know whose it is. You have it.', '*It is quite a good minute. Nothing happens in it.*'],
    },
    {
      r: 7,
      say: [
        '*Her face is shut. There is a card on a string. It says: BACK AT.*',
        '*You wait. You are not sure how long.*',
        'I went and sat on that rock. I have no idea what time it was.',
        'It was the time that it is when you are sitting on that rock.',
      ],
      end: 'backat',
    },
  ],
  // ------------------------------------------------------------ the under-gardener, and the one he has not told anybody about
  grower: [
    {
      r: 6,
      say: [
        'You will not say anything to the lettuces.',
        '*He rolls up one sleeve. There is a stalk. It goes a long way in.*',
        'It came up in me about a hundred years ago. I thought it best not to pull it. It has a bud on it.',
        {
          ask: [
            ['"What is it?"', ['It has not said. I do not like to press it.', '*He does the sleeve up again, loosely.*'], 'what'],
            ['Say hello to it', ['*It leans over a bit.*', 'It has never done that for anybody. It has not met anybody.'], 'hello'],
          ],
        },
      ],
    },
    {
      r: 6,
      say: [
        'It wants a particular rain. They get like that.',
        'There is a place in the abbey, on the second floor, where it comes in through the roof and lands on the singing.',
        'If you had a can.',
      ],
      do: { fetch: 'A can of rain', f: 1, left: 'You hold the can under the hole in the roof. It takes the whole of one hymn to fill.' },
      back: ['*It goes down in one.*', 'It would like to know who was the low one, at the back.', '*You look at the Abbot. He is looking at the sea, very hard.*'],
    },
    {
      r: 7,
      say: [
        'It is tonight. I can tell. It has gone quiet.',
        'They can smell it, that is the trouble. Everything that eats. They are coming up the beach.',
        'I would only talk to them.',
        go('Stand by the bed'),
      ],
      do: { fight: [['skit', 'skit'], ['jelly', 'eel'], ['clam', 'skit', 'skit']], hard: 0.9, name: 'Off the beds', sub: 'They can smell it' },
      won: ['*He has not moved. He has had both arms round his own sleeve the whole time.*', 'Has it gone? Have they all gone?', '*A leaf comes out, and has a look.*'],
      lost: ['They have had the beans. They have had my hat.', '*He opens his sleeve.* They did not find this one. It was holding its breath.'],
    },
    {
      r: 7,
      say: [
        '*It has opened. He is standing in front of it. He has been there since it got light, so that nobody could laugh.*',
        '*He moves over.*',
        '*It is a flower. It is about as big as your eye. It is brown.*',
        {
          ask: [
            ['"It is lovely."', ['*He looks at you to see if you are only saying it. You are not.*', 'It said good morning. In her voice. I never taught it that.'], 'lovely'],
            ['Say nothing', ['No. I could not think of anything either.', '*You stand there, the three of you, until it has had enough sun.*'], 'quiet'],
          ],
        },
      ],
      end: 'bloom',
    },
    {
      r: 7,
      say: [
        'I have had a letter from the gardener.',
        '*He holds it out. It says: “Dear sir. You seem to have been doing it for some time. I should carry on.”*',
        'It is a very good hand. I have been trying to think where I have seen it.',
        '*There is ink all down his sleeve. Neither of you brings it up.*',
      ],
    },
  ],
  // ------------------------------------------------------------ the one with the coats
  onion: [
    {
      r: 6,
      say: [
        'There was a letter. In one of my coats, a long way in. It has got my name on it.',
        'I have not opened it. It might be nice.',
        {
          ask: [
            ['Open it for him', ['*It says: “You were very good company today.” It does not say what day.*', '*He has to be wrung out.*'], 'read'],
            ['"Then keep it."', ['Yes! *He puts it back where it was. He pats it.* It is almost certainly nice.'], 'shut'],
          ],
        },
      ],
    },
    {
      r: 7,
      say: [
        'I have got one that is dry. A handkerchief. I do not know what to do with it.',
        'I heard somebody sniff. On the third floor, when you ate me past it. It was a very small sniff. They thought that nobody was there.',
      ],
      do: { carry: 'A dry handkerchief', f: 2, left: 'You leave the handkerchief on a loom. When your back is turned, somebody blows their nose. Twice.' },
      back: ['Did they use it? They USED it?', '*You tell him that it was twice.*', '*He is so proud that he has got the hiccups.*'],
    },
    {
      r: 7,
      say: [
        'I would like to be cross. I have never been. It always comes out as the other thing.',
        'You will have to be horrible. You need not mean it.',
        go('"Your buttons are wrong."'),
      ],
      do: { fight: ['onion'], hard: 0.4, name: 'Cross', sub: 'He has never tried it before' },
      won: ['I was FURIOUS! I was absolutely', '*He puts a hand up to his face, and looks at it.*', 'These are not the sad ones. These are SALTIER.'],
      lost: ['I SHOUTED at you! I am so sorry!', 'No! I am NOT sorry!', '*He keeps it up for nearly a minute.*'],
    },
    {
      r: 7,
      say: [
        '*There are eight coats on eight pegs, and a name over every one. None of them is his.*',
        'I have given them all out. I was afraid that when I got down to the last one there would not be anybody in it.',
        '*He undoes a button, to show you. There is somebody in there. He is quite small. He is perfectly dry.*',
        '“Hello,” he says. “It is a bit bright.” *He does it up again.*',
      ],
      end: 'pegs',
    },
  ],
  // ------------------------------------------------------------ the joiner, who has been given an hour
  joiner: [
    {
      r: 7,
      say: [
        'The clock gave me an hour. She said, have it off.',
        '*He has it in his pocket. He keeps feeling to see if it is there.*',
        'Where do I put it?',
        {
          ask: [
            ['"Use it now."', ['*He sits down. He looks straight ahead of him.*', 'Is it going? I cannot feel it going.'], 'now'],
            ['"Keep it for a wet day."', ['*He looks at the sky. He gets out a pencil. He puts it away.*', 'I will not measure it.'], 'wet'],
          ],
        },
      ],
    },
    {
      r: 7,
      say: [
        'There is a nail up there that is not in.',
        'It is on the top floor. I can hear it. I hear it when I lie down.',
        'You go. If I went I would do that one, and then I would do the next one.',
      ],
      do: { carry: 'His hammer', f: 4, left: 'It is just by the top step. You knock it in, and it is in. Then you have to walk away from all the others.' },
      back: ['And did you do one more?', '*You did not.*', '*He breathes out. It goes on for some time. There is a good deal of him, folded up.*'],
    },
    {
      r: 7,
      say: [
        'I have measured everything there is. Nobody has ever done me.',
        'I do not know where I stop.',
        go('"Stand up straight."'),
      ],
      do: { fight: ['joiner'], hard: 0.3, name: 'To length', sub: 'He would like to know where he stops' },
      won: ['*He makes a mark in the sand, with his heel, just where he is.*', 'There. I had always thought that it was further on.'],
      lost: ['I did not stop. *He looks at you, lying down.* Nor did you, for a good while.', 'I shall have to do it by myself, then. *He puts down the ruler.* There.'],
    },
    {
      r: 7,
      say: [
        '*There is one step on the beach. It does not go to anything. It has not got a number on it.*',
        'It is for sitting on.',
        {
          ask: [
            ['Sit on it', ['*There is just room. You can see the whole of the stair from here, and it is getting on perfectly well.*', 'There is nothing wrong with it, you know.'], 'sat'],
            ['"What comes after it?"', ['Nothing.', '*He says it the way that you would say the name of somewhere you had been on holiday.*'], 'none'],
          ],
        },
      ],
      end: 'step',
    },
  ],
}; // prettier-ignore
