// What the front of the game says. Everything here has to be true.
export const VERSION = '1.4';
// ---- THE MAKER'S NAME GOES BETWEEN THESE QUOTES. While there is nothing there, the game says nothing about it.
export const MAKER = '';
// newest first. what: short lines, one thing each
export const NEWS = [
  {
    v: '1.4',
    name: 'In both hands',
    what: [
      'A pad will do for all of it now, from the first page to the last. There are letters on the screen for when something wants a name.',
      'Every blow feels like what it was. So does nearly being hit by one.',
      'Ready-made ways to hold a pad, left-handed and one-handed among them, and a picture of yours that moves when it does.',
      'Feel the marks: a knock when you are standing in one, and another when it is time. It is in Options.',
      'If a pad goes to sleep in the middle of a fight, the fight waits.',
      'A dash goes the way you were going when you let go of the stick.',
      'Nothing that was still in the air can hurt you once you have won.',
      'If you walk away from a question, the next person is not asked it.',
      'People on the shore talk over their own heads, however big the window is.',
    ],
  },
  {
    v: '1.3',
    name: 'Passing through',
    what: [
      'People who live a long way off turn up early, on their way somewhere. You can beat them. You will have to go and find them to eat them.',
      'If you are good at this, the masters have heard. They wait less, and they notice when you always do the same thing.',
      'If it is going badly, help comes sooner, and does not mention it.',
      'The coast has a proper map, with a tide in it. The tide has a stair in it.',
      'At the end of a hunt you see all of it again, and who is still there.',
      'What comes of a choice is said on your way to the next thing, instead of stopping you.',
      'Somebody who would rather not read can skip the story. It is in Options.',
      'The lesson could leave you alone in a room with nothing to do. It does not any more.',
      'On a phone, what is said in capitals is no longer behind somebody’s health.',
    ],
  },
  {
    v: '1.2',
    name: 'Somewhere to stand',
    what: [
      'Every page is new. You cut what you choose, and there is always somebody standing next to it.',
      'The larder has all of them in it. Turn them round, and see every blow they have as slowly as you like, and what answers it.',
      'Stop in front of a master, go and practise on them, and come back to the same moment.',
      'A practice yard: anybody you have met, any one blow, at any speed.',
      'The stair, drawn on a board at the foot of it, with everywhere you have ever fallen.',
      'It says how it went, afterwards. The person who did it stands there too.',
      'Setting out has a page of its own, and so does every other way to play.',
      'Growing something shows it on you first. A door shows a little of what is behind it.',
      'Options that show you what they do, and a good many more of them.',
      'Records. Marks you can look at. A music player, with dancing.',
      'Leave it alone for a while and see what happens.',
    ],
  },
  {
    v: '1.1',
    name: 'It has weather now',
    what: [
      'Every blow of every sword is new, and so is everybody it lands on. Hats come off. Cuts stay cut.',
      'Five last blows for each sword. It depends how you got there.',
      'Two heavy blows can meet. Press once, as the ring closes.',
      'It rains. It gets dark. There are things to find that nobody is going to tell you about.',
      'The shore is an island, with quarters and paths, and it grows as people move in. Go to takes you to anybody.',
      'The five from above the chair have a good deal to say. Some evenings, everybody does.',
      'It waits for you the first time, and it notices if you keep getting something wrong.',
      'One thumb is enough. It is in Options.',
      'Somewhere to put a light, for people who have finished.',
      'And if anybody ever puts a scabbard out to air: knock.',
    ],
  },
  {
    v: '1.0',
    name: 'The whole of it',
    what: [
      'A story, from the first bite to the last door, and always a word in the sand about what to do next.',
      'The stair is longer. There is more on every floor of it, and people on it who remember you.',
      'Five more swords. None of them are lying about: each is found by doing something.',
      'It does not stop where it used to stop.',
      'New music everywhere, and every sword has a sound of its own.',
      'Three places to keep a game, each with a picture of who is in it.',
      'A save can be copied out as text, and brought in on another machine.',
      'A copy from before is kept, in case something happens to the real one.',
      'Marks: over fifty things worth having done. You may have some already.',
      'Every key and every button can be moved, and the pictures match your pad.',
      'It can be put on a phone or a computer and played with no connection.',
    ],
  },
  {
    v: '0.9',
    name: 'Before it had a number',
    what: [
      'A ring on the shore, thirty trials, and fights you can watch again.',
      'A coast, for afterwards.',
      'Somebody small who would like to know how you do that.',
    ],
  },
];
// what somebody might like to know before they hand it to somebody else
export const NOTE = [
  [
    'What happens in it',
    'You fight people with a sword, and then you may eat them. They are made of shell, stilts, string and paper lanterns. There is a bite, and some ink. There is no blood, and nobody is hurt who is anything like a person.',
  ],
  ['How it feels', 'It is mostly funny. It is also about being hungry, and about teachers, and some of the endings are sad.'],
  [
    'Light and noise',
    'Hard blows flash and shake. Options can turn all of that down or off, and can draw the sounds, or sound the marks on the ground.',
  ],
  [
    'What it asks for',
    'Nothing. There is nothing to buy, nothing to sign, and no adverts. It sends nothing to anybody, and what you do in it stays on this machine.',
  ],
];
export const MADE = [
  ['three.js', 'draws it', 'MIT licence'],
  ['Dela Gothic One', 'the large letters', 'SIL Open Font License 1.1'],
  ['Familjen Grotesk', 'the small letters', 'SIL Open Font License 1.1'],
];
// only said when there are files in sound/ (build.mjs counts them)
export const SOUND = ['ElevenLabs', 'made the music and the effects', ''];
export const REST = (files) =>
  files
    ? 'Every body and place is worked out by the game while you play. The music and the effects are files beside it, and where one is missing it plays its own.'
    : 'Every body, place, sound and note of music is worked out by the game while you play. There are no pictures or recordings in it.';
