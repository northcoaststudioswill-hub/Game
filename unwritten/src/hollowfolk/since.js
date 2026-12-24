// What the Ouren make of where he has been since the stair head, each said once (encounter.js topic and chat): Kolu's
// fire, Ahn-Meru, the great tools gone still, the open land past them, the first of the Drafts to be finished, and
// afterwards, the song at the Mouth. They know of it by hearing: what the ground passed up to them, what his steps
// carry, what has stopped. They ask; he shows; they answer. Nothing here answers what is never said aloud (WORLD.md).
//
// Of these the first that is due is said, before anything of an ordinary day.
//   when(F)  F: his progress flags            say    [text, mood, tone], one after another
//   asks     as carried.js: [what he can do, the pose, what they say to it], or left out if there is nothing to answer
//   silent   if he does nothing               last   said after either
export const SINCE = {
  oru: [
    { id: 'after', when: (F) => F.finale,
      say: [['It began again in the night, the scratching. Softer. I lay and listened. I think it was trying the tune.', 'wonder', 'a low note, held']] },
    { id: 'fire', when: (F) => F.koluFire,
      say: [['When the wind turns there is a ticking comes up the Makers\u2019 stair. Old brick, taking the heat. ...Kolu told me of a fire down there. I have sung of it, and never heard it.', 'wonder', 'a slow, careful note']],
      asks: [
        [{ label: 'Count beads along a cord in the air', note: 'the ones tied up over the fire' }, 'open', ['As many springs as that. ...I only ever counted the ones when Kolu was late.', 'sad', 'a falling note']],
        [{ label: 'Hold your hands out, as if to a hearth', note: 'it is still warm' }, 'offer', ['Then leave it so. A fire by a road is for whoever comes next. That was how Kolu said it.', 'calm', 'a warm, low hum']],
      ],
      silent: ['You need not show me. There is ash on you, and I can hear it settle.', 'calm', 'a slow, low voice'] },
    { id: 'open', when: (F) => F.lowReached,
      say: [['Your steps have changed. You walk like someone who has been where nothing sends the sound back. How far does it go?', 'question', 'a rising, careful note']],
      asks: [
        [{ label: 'Turn all the way round, with your arm held out', note: 'as far as that, on every side' }, 'open', ['And no walls. Then a song would go out there and not come home by itself. Someone would have to stand, and answer it.', 'wonder', 'a wondering, breathy note']],
        [{ label: 'Knock on the air, then point far off, and further', note: 'the posts that take up a note' }, 'open', ['One takes it from another? Hm! Then the Makers had someone a long way off to call to. I like them better for it.', 'happy', 'a dry, warm chuckle']],
      ],
      silent: ['Far, then. I will put a long rest in the song, there, and walk about in it.', 'calm', 'a slow, low voice'] },
    { id: 'draft', when: (F) => F.finishedDraft,
      say: [['There is one less scratching, out past the Mouth. I count them, most days. ...It did not stop the way a thing stops when it cracks. It stopped like the end of a song.', 'wonder', 'a slow, wondering note']],
      asks: [
        [{ label: 'Draw one short line in the air, and stop', note: 'that was all it wanted' }, 'open', ['One line. All that scratching, and it was one line short. I will remember it that way: a small note, and then the quiet after, which is part of it.', 'calm', 'a deep, settled note']],
        [{ label: 'Stand quite still, with your head up', note: 'how it stands now' }, 'open', ['It stands? Then it is somebody. Bow to it for me, when you go by.', 'calm', 'a warm, low hum']],
      ],
      silent: ['No. I would not know how to tell it either.', 'calm', 'a slow, low voice'] },
  ],
  brann: [
    { id: 'after', when: (F) => F.finale,
      say: [['I sang, at the Mouth. You will not have heard me. ...You heard me. Hm. It is easier with the others.', 'calm', 'a gruff, low hum']] },
    { id: 'kiln', when: (F) => F.brannKiln,
      say: [['That ash on you is not Hann\u2019s. Too fine. It is out of a small kiln with a red band on it, and a crack up one side.', 'warn', 'a low hum, that stops']],
      asks: [
        [{ label: 'Hold up five fingers, and let them swing', note: 'the cords on the frame' }, 'open', ['Still hanging? ...I tied the last of those in a hurry. It was not a good knot.', 'sad', 'a rough, low note']],
        [{ label: 'Press the heel of your hand into your palm', note: 'the last lump on the slab, and the prints in it' }, 'heart', ['I had only started that one. ...Did it keep the hand? Clay does.', 'sad', 'a rough, low note']],
      ],
      silent: ['No need. I know where everything is.', 'sad', 'a flat, quiet hum'],
      last: [['Rest there, when you are down there. It was a good place to sit. Somebody should.', 'calm', 'a low, slow hum']] },
    { id: 'meru', when: (F) => F.meruReached && !F.brannKiln,
      say: [['There is sand on you. I know the sound that sand makes, coming off. You went all the way down. Ahn-Meru.', 'warn', 'a flat, low hum']],
      asks: [
        [{ label: 'Lay a finger on your lips', note: 'nothing there makes a sound' }, 'bow', ['No. It did not when I left. ...I had thought there might be wind, by now.', 'sad', 'a falling hum']],
        [{ label: 'Point at Brann, then down the valley', note: 'would they go back' }, 'open', ['Not this spring.', 'sad', 'a short, hard note']],
      ],
      silent: ['...Yes. That is what it sounds like.', 'sad', 'a very low note'] },
    { id: 'setter', when: (F) => F.meruSettled,
      say: [['You walk like a pot that has been picked up and put down again. That was a setting frame. The old kilns had them, to load. It never let two pots touch.', 'calm', 'a low, slow hum'], ['Standing still now, is it? With the rows full? ...Then it finished. Not many of us can say so.', 'calm', 'a quiet, level note']] },
    { id: 'plumb', when: (F) => F.plumb,
      say: [['Show me that. ...A mason\u2019s bob. Fired clay, turned true, and hung from the exact middle. Do you know what it is for? It finds straight down.', 'question', 'a rough hum, rising'], ['And you throw it at things. Hm. Keep the cord dry.', 'warn', 'a dry, low hum']] },
  ],
  hann: [
    { id: 'after', when: (F) => F.finale,
      say: [['I have a big pot drying. It is for the Mouth, set down empty, facing out. If they are going to listen, they may as well have something to sing into.', 'happy', 'a big, warm hum']] },
    { id: 'hod', when: (F) => F.hodLaid,
      say: [['The ground sighed, a while ago. I was in the pit up to my elbows, and it went right through me. Something put down a thing it had carried a very long way.', 'wonder', 'a deep, slow note'], ['Your feet know about it. I will not ask. But leave that bed a season before anyone digs there. Ground that has been carried is tired.', 'calm', 'a warm, low hum']] },
    { id: 'mill', when: (F) => F.pitsPugged,
      say: [['There was a kneading, far down. I used to feel it in the pit, of an evening. Round, and round, and press. It has stopped, and I miss it.', 'question', 'a low, thoughtful note']],
      asks: [
        [{ label: 'Stack one hand on the other, up and up', note: 'the clay it had ready' }, 'open', ['All that, pugged and stacked, and nobody came to fetch it? ...Well. Good clay does not mind waiting. It is better for it.', 'calm', 'a deep, easy note']],
        [{ label: 'Turn a crank in the air, slower and slower', note: 'it stopped by itself, at the end' }, 'offer', ['With the last of it pushed out clean, I hope. You must never leave clay in the barrel. ...It would know that. Yes.', 'happy', 'a warm, rolling hum']],
      ],
      silent: ['You have it up to the knees. Do not wash that away. I will scrape it off, and use it.', 'happy', 'a dry, warm hum'] },
  ],
  darra: [
    { id: 'after', when: (F) => F.finale,
      say: [['It stopped scratching because of ME. I sang the loudest. Oru says it was all of us. It was mostly me.', 'happy', 'a bright, quick warble']] },
    { id: 'hill', when: (F) => F.hodSeen,
      say: [['Hann says there is a hill that goes for walks. Hills do not go for walks. ...DO they?', 'question', 'a chirp, going up and up']],
      asks: [
        [{ label: 'Walk your fingers slowly along your arm', note: 'there is one' }, 'open', ['I KNEW it! I am going to sit on ours, and wait.', 'happy', 'a shriek of a chirp']],
        [{ label: 'Draw a ring on the ground, and go round it again', note: 'always the same way round' }, 'open', ['Round and round? I do that. You have to have somebody say stop.', 'calm', 'a chirp, then a slower one']],
      ],
      silent: ['That is not a no. You did not say no!', 'happy', 'a pleased chirp'] },
    { id: 'striker', when: (F) => F.strikerSettled,
      say: [['Something went BONG! Right down at the bottom of the road! It came up through my feet! Was that you?', 'wonder', 'a bright, quick warble']],
      asks: [
        [{ label: 'Hold your arms wide, for the size of it', note: 'the size of what made it' }, 'open', ['As big as THAT? And it hits things to hear what they say? That is what I do! Brann always tells me stop.', 'happy', 'a rising run of notes']],
        [{ label: 'Bring one fist down slowly on the other, and hold it there', note: 'how it came to rest' }, 'open', ['It rang ITSELF? And then it listened? ...I am going to try that. Not hard.', 'question', 'a chirp, then a slower one']],
      ],
      silent: ['It WAS you. You have the look.', 'happy', 'a pleased chirp'] },
  ],
  umu: [
    { id: 'after', when: (F) => F.finale,
      say: [['...I was afraid to sing at it. Then I was singing, and I had not noticed when the one turned into the other. I would go again.', 'calm', 'a soft, breathy note']] },
    { id: 'line', when: (F) => F.heardLine,
      say: [['...Darra told me. You wrote a line on nothing, and Darra stood on it. Darra said it a great many times.', 'question', 'a soft, unsure note']],
      asks: [
        [{ label: 'Write a short line in the air, beside the chimes', note: 'for Umu to see' }, 'open', ['...oh. It makes no sound at all. It is like just after I have rung one, when it is over and still there.', 'wonder', 'a breath, and then a note']],
        [{ label: 'Hold your hand out flat, and nod', note: 'Darra has it right' }, 'offer', ['...then I will tell Darra I believe it. I did already. Darra likes to be told.', 'happy', 'a small, warm note']],
      ],
      silent: ['...it is all right. I believed it the first time.', 'calm', 'a soft, breathy note'] },
    { id: 'sitter', when: (F) => F.sitterFelled,
      say: [['...there was a creak, past the Mouth. Like a stool, with someone on it who had been told not to move. It has gone. I hope they can sit how they like now.', 'calm', 'a soft, falling note']] },
  ],
};
export const sinceKey = (s) => 'told-since-' + s.id;

/** The first thing this one has not said yet about where he has been, or null. busy: he has something of his own to show them
 *  or tell them first, so nothing that wants an answer. */
export function sinceTopic(p, F, busy) {
  return (SINCE[p.id] || []).find((s) => !p.knows(sinceKey(s)) && !(busy && s.asks) && s.when(F)) || null;
}
