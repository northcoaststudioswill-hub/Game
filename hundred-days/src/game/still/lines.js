/** What people say about the Stillness. By the cast's keys; first while it is far off, then when it is at the street ends, then close. */
export const ASK = 'What do you make of it?';
export const OPINION = {
  brann: ['Never seen rust that colour. It isn’t rust. I just keep hoping.', 'I threw a bolt into it. It got about halfway. You can go and look, it’s still there.', 'It comes on when she slows and it goes back when she’s wound. That’s not weather, courier. That’s a machine doing what it was built to.'],
  ione: ['You can’t hear it. I’ve tried. That’s what I can’t get past. Everything makes a noise.', 'There’s a bell in the north street that was halfway through a stroke. I know how it ends. I hum it, going past.', 'If it gets me, let it be mid-swing. Not looking for a pencil.'],
  fen: ['It isn’t an illness. I’d know. I’d be tired.', 'I got one out. Reached in and got a sleeve. They’d no idea. They finished the sentence.', 'They aren’t dead in there. They’re only not going. I say that to people. I say it to me.'],
  odile: ['I’ve marked down everything grey.', 'There’s eleven pounds four owing to me in the north street. I can see him. He’s got the purse out.', 'If you see me standing very still, dear, give me a push. I might only be thinking.'],
  perrin: ['Lovely clear view of the end of the world, friend. Tuppence with the telescope.', 'I’ve stopped selling the telescope.', 'I’d like it to catch me smiling. So I’m practising. How’s this?'],
  lunet: ['It’s got no weave to it. I looked and looked.', 'There’s washing out over the east street, stopped in the wind. I’ve never got a fold to stay like that in my life.', 'I’ve sewn my name in. In case somebody has to be told which one I was.'],
  hollis: ['There’s a word for it in the oldest book. Somebody has written “see over”, and torn off the page.', 'I’ve been drawing the edge each morning. It has a very decided handwriting.', 'I used to want one more day to finish the chapter. Now I’d like to be found in the middle of it.'],
  ulric: ['One yard and four inches a day, at present. I’d prefer not to have measured it.', 'It follows the needle exactly. If the needle went up, it would go back. I’ve checked that, on paper, eleven times.', 'I have the date for each street. I’ve been taking people round, one at a time, the evening before.'],
  vesna: ['I’ve put a rope across. I don’t know what I’m going to tell people it’s for.', 'I lost a man at the north barricade. He went to look. He’s got his hand up. I salute him, mornings.', 'I count the ones out there too. Somebody should have the number.'],
  rosamund: ['It’s only the dark with the light left on.', 'The last lamp’s in there, still lit. It doesn’t give anything. It’s like a picture of a lamp.', 'I go up to the edge and say goodnight. Not for them. Well. For them.'],
  dmitri: ['At my age you stop looking at horizons. They’re always up to something.', 'I shouted the one about the bishop at it. Not a flicker. I’ve played worse rooms.', 'I’d sit further back, but these are the good seats.'],
  kesh: ['When I called the turns you could see it, some mornings. Out past the hills. We’d wind, and it would go back. Nobody ever remarked on it.', 'It’s only what was always there. We used to be louder.', 'Don’t be frightened of it. Be cross with it. It’s much better for the circulation.'],
  bastien: ['It’s moving. Put a stone down and look again tomorrow. I’ve got forty stones.', 'You can go in, you know. If you’re quick. I held my breath, which was stupid.', 'I used to want to see past the last lamp. There’s a lot more last than there was.'],
  quill: ['I can see it from my window, if I stand on the box. I don’t stand on the box.', 'I waved to the lady at Eastgate. I know she can’t. I thought, what if she can?', 'Do they know what day it is, in there? When they come out somebody should tell them kindly.'],
  tamsin: ['There’s addresses in it! What do we do about the addresses?', 'I ran in and got a letter through a door and ran out. It’s in there. It’s DELIVERED. It counts.', 'If it gets me on the round, finish the round.'],
  casimir: ['My father’s papers call it “the margin”. One isn’t told what it is the margin of.', 'It is very orderly. I had always supposed that that was what I wanted.', 'I notice it doesn’t ask who is on the List.'],
  penwick: ['It is rather like her room. When the reading stops.', 'I find I’m not afraid of it. I’ve been living next door to it for four years.', 'Would they know each other, in there? I only wondered.'],
  corra: ['Seen it before. You sit long enough in one place, you see the edges of things.', 'Had a fella by the barricade gave me his gloves last winter. I put them back on him.', 'It’s the only thing in this city that’s never moved me on.'],
  marrow: ['The tide holds it off, this side. I’d not say so in front of the tide.', 'It’s at the foundry wall. We’re all shifting up a bed.', 'It can have the bridge last. I’ve only just got it down.'],
  jory: ['IT’S NOT FOG. I checked.', 'If you throw a fish in, it stays up!', 'Gran says stand where I can see you. I’m ALWAYS where she can see me now.'],
  nettle: ['You can’t feed it and it won’t say if it’s short. I’ve no patience with it.', 'It got the soup. It got the actual soup.', 'There’s nine of ours in there. I’ve kept the bowls out.'],
  osric: ['Finished, is what that is.', 'I’d a good fire going, and it stopped, and it’s still a good fire.', 'Told you. I told all of you. …I’d give a lot to have been wrong.'],
  mina: ['It’s ten past four, dear. That’s all it is. It’s just got bigger.', 'I stopped nineteen clocks myself, and that’s how they felt. I ought to have wound them.', 'I’m not going to dust it.'],
  dob: ['Doesn’t bite. I tried it with a line.', 'My float’s in there. Hasn’t gone under. Hasn’t gone anywhere.', 'Good place for a sit. That’s how it gets you.'],
};
/** Overheard, as lines.js: for anybody, when it is at the street ends. */
export const TALK = [
  ['Have you been to look?', 'No. Have you?', 'No.'],
  ['It’s nearer.', 'It’s the light.', 'It’s nearer, and it’s the light.'],
  ['My sister’s street went Tuesday.', 'Is she…', 'She’s at the window. She looks well.'],
  ['There’s a pigeon stopped over the Exchange.', 'What, dead?', 'No. Just… over it.'],
  ['When they wind it, it goes back.', 'Who told you that?', 'I stood there and watched my own gate turn green again.'],
];
export const ALONE = ['Don’t look up. …I looked up.', 'It was past the lamp yesterday. It was.', 'Quiet, that end.'];
/** Before their house goes: who will go where, and who won't. */
export const LEAVE = {
  ask: (n) => (n < 2 ? 'It’ll be at your door by tomorrow. Where will you go?' : `It’ll be at your door in ${n} days. Where will you go?`),
  yes: ['I’d thought I’d just stop in. …No. You’re right. I’ll get my coat.', 'I haven’t anywhere. …Would they? Would you ask them? I’ll bring a chair.'],
  no: 'I’ve lived in that house a long time. I think I’ll see it out. It’s kind of you to call.',
  gone: 'I’ve packed. It’s one bag. You’d think it’d be more.',
};
export const BARK_IN = ['Your own spring sounds very loud.', 'Nothing here is moving but you.'];
