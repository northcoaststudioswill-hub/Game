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
        'I might do one, and then be done with it. What should it be?',
        {
          ask: [
            ['"Something small."', ['I could nearly do that by accident.'], 'small'],
            ['"Something for somebody."', ['Oh.', 'I had only ever thought of the shape.'], 'gift'],
          ],
        },
      ],
    },
    {
      r: 6,
      say: [
        '*It is a cup, standing up all by itself. He has both hands in the air.*',
        'It wants to go somewhere warm, and be left. I will only go and look.',
        'There is a warm bit behind the light, on the fourth floor. Would you? And do not look either.',
      ],
      do: { carry: 'A cup, still wet', f: 3, left: 'You put the cup in where it is warm. You do not look. You look.' },
      back: ['*It has come down by itself, on the tide. He has half in each hand.*', 'I did not hear it go. I always used to hear them go.'],
    },
    {
      r: 7,
      say: [
        'There was air in it. Somebody has to get the air out before you start.',
        'You have to hit it. I have never liked to.',
        go('"Hold still."'),
      ],
      do: { fight: ['clay'], hard: 0.4, name: 'Getting the air out', sub: 'He has never liked to' },
      won: ['*He is quite flat. A bubble comes up, and goes pop.*', 'That has been in there since I was a lad.', 'Do you know, I think that it was a sneeze.'],
      lost: ['*You are both lying down.*', 'Well, it is out of one of us.'],
    },
    {
      r: 7,
      say: [
        '*There is a cup on a shelf. It has been mended down the middle with something yellow.*',
        'It is meant to be gold. It is mustard.',
        'That one is done.',
        {
          ask: [
            ['Drink out of it', ['*It is a little bit hot, down one side.*', 'It leaks, and it is DONE.'], 'drank'],
            ['Leave it on the shelf', ['*You both look at it not falling down.*', 'I keep thinking that I ought to do something. It is wearing off.'], 'left'],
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
        'I do not know what to wear.',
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
        'There ought to be three hands. There was a thin one, that never stopped.',
        'I took it off. It was like living with a child.',
        'I would like it back. It is on the first floor, telling everybody that it is a reed.',
      ],
      do: { fetch: 'A thin hand', f: 0, left: 'It is the one that is going round. You take it by the end that is not pointing.' },
      back: ['*It clicks on. It sets off at once.*', 'Oh. Seconds. There are such a LOT of them. Have you all been having these?'],
    },
    {
      r: 7,
      say: [
        'I would like to lose a minute. People say that it is so restful.',
        'I cannot do it by myself, dear. I always know where it is.',
        go('"Come here, then."'),
      ],
      do: { fight: ['clock'], hard: 0.4, name: 'Losing a minute', sub: 'She always knows where it is' },
      won: ['It was twenty-one minutes to. It is nineteen minutes to. Where did it GO?', '*You both look under things.*'],
      lost: ['I have gained one. *She holds it out.* You have it.', '*Nothing happens in it.*'],
    },
    {
      r: 7,
      say: [
        '*Her face is shut. There is a card on a string. It says: BACK AT.*',
        'I went and sat on that rock. I have no idea what time it was.',
        'It was the time that it is when you are on that rock.',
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
        'It came up about a hundred years ago. I thought it best not to pull it. It has a bud on it.',
        {
          ask: [
            ['"What is it?"', ['It has not said. I do not like to press it.'], 'what'],
            ['Say hello to it', ['*It leans over a bit.*', 'It has never done that for anybody. It has not met anybody.'], 'hello'],
          ],
        },
      ],
    },
    {
      r: 6,
      say: [
        'It wants a particular rain. They get like that.',
        'In the abbey, on the second floor, it comes in through the roof and lands on the singing.',
        'If you had a can.',
      ],
      do: { fetch: 'A can of rain', f: 1, left: 'You hold the can under the hole in the roof. It takes the whole of one hymn to fill.' },
      back: ['*It goes down in one.*', 'It would like to know who was the low one, at the back.', '*You look at the Abbot. He is looking at the sea, very hard.*'],
    },
    {
      r: 7,
      say: [
        'It is tonight. It has gone quiet.',
        'Everything that eats can smell it. They are coming up the beach.',
        'I would only talk to them.',
        go('Stand by the bed'),
      ],
      do: { fight: [['skit', 'skit'], ['jelly', 'eel'], ['clam', 'skit', 'skit']], hard: 0.9, name: 'Off the beds', sub: 'They can smell it' },
      won: ['*He has had both arms round his own sleeve the whole time.*', 'Have they all gone?', '*A leaf comes out, and has a look.*'],
      lost: ['They have had the beans. They have had my hat.', '*He opens his sleeve.* They did not find this one. It was holding its breath.'],
    },
    {
      r: 7,
      say: [
        '*It has opened. He is standing in front of it, so that nobody can laugh.*',
        '*He moves over.*',
        '*It is a flower. It is about as big as your eye. It is brown.*',
        {
          ask: [
            ['"It is lovely."', ['*He looks to see if you are only saying it. You are not.*', 'It said good morning. In her voice. I never taught it that.'], 'lovely'],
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
        '*It says: “Dear sir. You seem to have been doing it for some time. I should carry on.”*',
        'It is a very good hand.',
        '*There is ink all down his sleeve. Neither of you brings it up.*',
      ],
    },
  ],
  // ------------------------------------------------------------ the one with the coats
  onion: [
    {
      r: 6,
      say: [
        'There was a letter, a long way in, in one of my coats. It has got my name on it.',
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
        'I have got a DRY handkerchief. I do not know what to do with it.',
        'I heard somebody sniff, on the third floor. It was very small. They thought that nobody was there.',
      ],
      do: { carry: 'A dry handkerchief', f: 2, left: 'You leave it on a loom. When your back is turned, somebody blows their nose. Twice.' },
      back: ['They USED it?', '*You tell him that it was twice. He is so proud that he has got the hiccups.*'],
    },
    {
      r: 7,
      say: [
        'I would like to be cross. It always comes out as the other thing.',
        'You will have to be horrible. You need not mean it.',
        go('"Your buttons are wrong."'),
      ],
      do: { fight: ['onion'], hard: 0.4, name: 'Cross', sub: 'He has never tried it before' },
      won: ['I was FURIOUS! I was absolutely', '*He looks at his hand.*', 'These are not the sad ones. These are SALTIER.'],
      lost: ['I SHOUTED at you! I am so sorry!', 'No! I am NOT sorry!', '*He keeps it up for nearly a minute.*'],
    },
    {
      r: 7,
      say: [
        '*There are eight coats on eight pegs, and a name over every one. None of them is his.*',
        'I was afraid that when I got down to the last one there would not be anybody in it.',
        '*He undoes a button, to show you. There is somebody in there. He is quite small, and perfectly dry.*',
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
        '*He keeps feeling in his pocket, to see if it is there.*',
        'Where do I put it?',
        {
          ask: [
            ['"Use it now."', ['*He sits down.*', 'Is it going? I cannot feel it going.'], 'now'],
            ['"Keep it for a wet day."', ['*He gets out a pencil. He puts it away.*', 'I will not measure it.'], 'wet'],
          ],
        },
      ],
    },
    {
      r: 7,
      say: [
        'There is a nail on the top floor that is not in. I hear it when I lie down.',
        'You go. If I went I would do that one, and then I would do the next one.',
      ],
      do: { carry: 'His hammer', f: 4, left: 'You knock it in, and it is in. Then you have to walk away from all the others.' },
      back: ['And did you do one more?', '*You did not. He breathes out. There is a good deal of him, folded up.*'],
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
      lost: ['I did not stop. *He looks at you, lying down.* Nor did you, for a good while.'],
    },
    {
      r: 7,
      say: [
        '*There is one step on the beach. It has not got a number on it.*',
        'It is for sitting on.',
        {
          ask: [
            ['Sit on it', ['*You can see the whole of the stair from here. It is getting on perfectly well.*', 'There is nothing wrong with it, you know.'], 'sat'],
            ['"What comes after it?"', ['Nothing.', '*He says it like the name of somewhere he had been on holiday.*'], 'none'],
          ],
        },
      ],
      end: 'step',
    },
  ],
}; // prettier-ignore
