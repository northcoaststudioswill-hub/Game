// What four of the Ouren make of what the Low Country left in him (gameplay/keeps.js; encounter.js carried).
// He does not speak: he shows, they answer. Oru has wondered aloud whether rows still stand anywhere: here is the
// answer, and what they do with it. Nothing here says what waking a jar would mean, or why the rows were left whole.
// asks: [what he can do, the pose, what they say to it]; silent: if he does nothing.
export const CARRIED = {
  note: {
    ask: { label: 'Stand close, and let Oru hear the note in you', note: 'from the rows, in the open land' }, pose: 'heart',
    first: [
      ['That is not yours. You have no note, Silent One. I have listened for it.', 'question', 'a slow, careful note'],
      ['That is a jar. A whole one. ...Where did you stand, to get that in you?', 'wonder', 'a note that shakes'],
    ],
    asks: [
      [{ label: 'Hold your hands apart, then further, then further', note: 'there are hundreds' }, 'open', ['As many as that. Standing? In their rows? ...I have sung for the broken ones since before Brann came up. I never had a song for whole ones.', 'wonder', 'a low note, held a long time']],
      [{ label: 'Lay your cheek on your hands', note: 'they are quiet there' }, 'bow', ['Asleep. Is that what it is? I do not know what I was, before the first note. Nobody does. I would not call it sleep. I would not call it anything.', 'calm', 'a slow, low voice']],
      [{ label: 'Put a finger to your lips', note: 'you did not wake them' }, 'bow', ['You left them as they were. Good. I would want to be asked first. I was not asked. I do not mind it now.', 'calm', 'a deep, settled note']],
    ],
    silent: ['You are not going to tell me how many. ...No. Better. Let me think there are a few.', 'calm', 'a slow, low voice'],
    last: [['Sit by me tonight. When we sing the day out, I will leave a space in it, and you can stand in the space.', 'calm', 'a warm, low hum']],
  },
  weight: {
    ask: { label: 'Stamp, once, and let Hann feel the ground', note: 'the gate\u2019s weight, from the town under the lake' }, pose: 'open',
    first: [
      ['Ho! Do that again. No, do not, my pots. ...That was not you. You weigh about what a basket does.', 'happy', 'a big, startled warble'],
      ['That is a slab coming down in its own slot. I know that sound from below: I have dug under one. What was it holding?', 'question', 'a rising, curious hum'],
    ],
    asks: [
      [{ label: 'Draw a wide circle low down, and wave your fingers', note: 'water; a whole lake of it' }, 'open', ['All that water, and somebody\u2019s streets under it. And you let it go. Hm! Good wet clay for years, down there. I would want a very large basket.', 'happy', 'a warm, rolling hum']],
      [{ label: 'Make a roof with your hands, and look in under it', note: 'there are houses' }, 'offer', ['With shelves? Were there cups on them? ...People who leave the cups were coming back, or were told to hurry. I never know which I would rather.', 'sad', 'a low, thoughtful note']],
    ],
    silent: ['Never mind. The ground has told me more than you have, and it only said one thing.', 'happy', 'a dry, warm hum'],
    last: [['Stand on the shelf with me a while before you go. If it holds the two of us it will hold anything.', 'calm', 'a deep, easy note']],
  },
  breath: {
    ask: { label: 'Hold your right hand out, palm up, to Brann', note: 'the heat in it is the kiln\u2019s' }, pose: 'offer',
    first: [
      ['Do not touch me with that. ...No. Hold still. Closer.', 'warn', 'a hard hum, that softens'],
      ['That is wood fire. Three days of it, and shut in to cool slowly. Somebody knew what they were doing. That is a good heat.', 'calm', 'a low, slow hum'],
    ],
    asks: [
      [{ label: 'Climb a stair in the air with two fingers, up and up', note: 'chamber over chamber' }, 'open', ['One fire, and it goes up through all of them. The top one would fire even. I have never once fired even. I have a dome the size of a bath and it cracks one in three.', 'sad', 'a rough, low note']],
      [{ label: 'Blow across your palm, as if to put it out', note: 'the kiln is cold now' }, 'bow', ['Out? You let it out? ...Well. It could not have been let burn for nobody for ever. A kiln that is never opened is only a hot hill.', 'calm', 'a long, falling hum']],
    ],
    silent: ['You have no idea what you are carrying. That is all right. I do.', 'calm', 'a low, steady hum'],
    last: [['I was that hot, once. So was Oru. We none of us remember it. Leave your hand there a moment longer.', 'calm', 'a quiet, level note']],
  },
  line: {
    ask: { label: 'Write a line along the ground in front of Darra', note: 'you can hold one more of them now' }, pose: 'open',
    first: [
      ['You did it again! There are more of them now! How many can you do? Do them all!', 'happy', 'a bright, quick warble'],
      ['Can I stand on it? I am standing on it. I am standing on NOTHING, look!', 'happy', 'a shriek of a chirp'],
    ],
    asks: [
      [{ label: 'Spread your arms wide, level and empty', note: 'a whole land with nothing on it' }, 'open', ['A place with nothing in it? None at all? Then you could put ANYTHING. I would put a hill. Then I would put another one so that it had a friend.', 'wonder', 'a rising run of notes']],
      [{ label: 'Draw a person in the air, and rub it out, and draw it again', note: 'somebody tried three times' }, 'offer', ['They kept starting again? I do that with bowls. Hann says the third one is always worse. It is not. It is just the one where you stopped.', 'question', 'a chirp, then a slower one']],
    ],
    silent: ['You are not saying anything. You never say anything. I have decided it means yes.', 'happy', 'a pleased chirp'],
    last: [['I am going to tell Umu. Umu will not believe it. Stay there, so I can point at you.', 'happy', 'a chirp, already leaving']],
  },
};
