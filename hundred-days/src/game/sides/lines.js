/**
 * How standing with a side changes what its people say when she walks up: warm (2 and over), cold (-2 and under), shut
 * (-4 and under); `with` is said to somebody on another side, civilly. And what is said to someone who knows too much.
 */
export const GREET = {
  vesna: { warm: 'Evening, colleague. …I’ve been wanting to call somebody that.|You’ve still got the band on. It’s straight, and everything.', cold: 'Courier. Move along. I’m saying that in the ordinary way.', shut: 'You know what I’m meant to do if I see you at the stools. So I’m looking at that lamp-post.', with: 'You’re with them. That’s all right. I’d sooner know. I know where to stand, then.' },
  casimir: { warm: 'Good morning. I have been telling people that you’re one of us, and then having to explain who I meant by “us”.', cold: 'Good day. I find I’ve nothing prepared.', shut: 'I shall cross the plaza, now, courier. I’m so sorry. I’m not very good at it.' },
  rosamund: { warm: 'I leave the lamp by your door till last. So it’s the one that’s been lit the least.', cold: 'I still try your handle. I’ve stopped saying goodnight to it.', shut: 'I’ve been told to report where you go. I’ve put “home”. I put it every night.' },
  odile: { warm: 'Watch discount. There isn’t one. I’ve just invented it, don’t spread it about.', cold: 'It’s full price for you. It’s always been full price. You’ll notice it now.', shut: 'Closed. …I know I’m standing here. I’m closed in the shape of a person.' },
  penwick: { warm: 'One feels so much safer, with you about in that… is it a band? It’s very smart.', cold: 'Oh. I was told not to… well. How do you do. I must dash. I’m not going anywhere.', shut: 'I didn’t see you. I’m so sorry. I was asked not to.' },
  ulric: { warm: 'I have your share here. I’ve taken nothing off for conversation.|You’re entered as “one”. I look at it sometimes. It’s a very good figure.', cold: 'Good morning. That was a statement of the time.', shut: 'I’ve closed your column. It isn’t spite. It simply stopped adding up.', with: 'You’re elsewhere, I understand. I’ve left the line blank. One never rules off a blank.' },
  corra: { warm: 'Sit down. Same as anyone. That’s the good crate, though.', cold: 'You want to walk round? People do. There’s plenty of round.', shut: 'I’d call you something. I can’t think what’s low enough that I haven’t been.' },
  dmitri: { warm: 'Here’s our own Post! Equal to anybody! I tell them that. I say, look at the state of her, equal to anybody.', cold: 'I had a joke for you. I’ve given it to someone else.', shut: 'No joke today, my dear. That’s how you’ll know.' },
  marrow: { warm: 'Mind the edge. …Not you. You know where it is. You’re ours.', cold: 'It’s down. For now. You’ll forgive me if I stand on it.', shut: 'You’ve got a nerve, coming across that.' },
  nettle: { warm: 'There’s your bowl. I’ve told them all. Nobody’s to use the one with the chip.', cold: 'It’s hot. It’s there. I’d not see anyone go without. I’m not stopping to talk.', shut: 'Eat. Then go. I feed anybody. That’s all that is.' },
  jory: { warm: 'I’ve put you in the book as OURS. In capitals. I’d run out of underlining.', cold: 'I didn’t do the lamp for you last night. I thought about it, though.', shut: 'I looked up. It was you. I looked down again.' },
  osric: { warm: 'I HEARD THAT WAS YOU. No, I didn’t. I felt it. You’ve had that nail seen to.', cold: 'WHAT? …No. I heard.', shut: 'I can’t hear you. I’m not pretending, this time. I’m just not going to.' },
  mina: { warm: 'I’ve put you in with the hours, dear. In a small way.', cold: 'It’s ten past four. You’d know all about that sort of thing.', shut: 'I’ve been polite to people like you before. It’s in the wall behind me.' },
  dob: { warm: 'Found you a button. It’s not yours. I thought you’d like to be given something.', cold: 'Nothing for you’s come down. I did look.', shut: 'You’d be surprised what floats. You’d not be surprised, I suppose.' },
  fen: { warm: 'Good, you’re here, hold this. …That’s hello. That’s how I say hello to people I like.|You’ve got an apron. You’re staff. Staff eat. Have you eaten?', cold: 'Are you hurt? No? Then I’m busy.', shut: 'If you’re bleeding, sit there. If you’re not, I don’t want you in here.', with: 'You’re with that lot. Fine. You’ve still got a knee. How’s the knee?' },
  quill: { warm: 'I’ve given you a peg. It’s the fourth peg. There are four pegs.', cold: 'I’m not cross. I’ve just stopped counting your buttons.', shut: 'Fen says I’m allowed to say hello. Hello.' },
  brann: { warm: 'Yours is the hook on the end. I’ve put your name over it. It’s only chalk. It’s good chalk.', cold: 'Bench is full.', shut: 'I’ve nothing of yours here. I went through and checked.' },
  ione: { warm: 'I did you a bracket. For the key. So it’ll hang level.', cold: 'Mind that. No. I mean mind it as in don’t come any closer to it.', shut: 'I’ve had tools let me down. I don’t shout at them. I put them in a different drawer.' },
  kesh: { warm: 'You look done in. That’s a compliment, from this family.', cold: 'You’re carrying something you haven’t delivered. I can always tell. It’s in the shoulders.', shut: 'Anselm would have been very polite to you. I’ve not got his manners.' },
  hollis: { warm: 'I’ve put you in the chapter called “Those Who Helped”. It was going to be a footnote!', cold: 'I had you in chapter ten. I’ve moved you to the index.', shut: 'I’ve a word for you. I’m not going to use it. It’s a perfectly good word, and you’d spoil it.' },
};
/** Said once, the first time she talks to them after it's true: added to their `news` in cast.js. */
export const SIDE_CAST_NEWS = {
  vesna: [['order:soft', 'I keep looking for the bit of me that signed things. It’s gone quiet. I rather miss it. No, I don’t.'], ['order:hard', 'I’ve done what it said. All of it. It took a day and a half. I’m a very good sergeant.'], ['order:sold', 'You read it out. I’d have had to do it, and you read it out. I’m furious. I’ve not slept so well in weeks.'], ['nightBy:key', 'It was quiet, all right. I’ve wanted a quiet crowd for nine years. I didn’t want that one.']],
  casimir: [['ring:open', 'You have my father’s ring off. I pass it. It’s smaller than I remember. One says that about schools.'], ['ring:given', 'I’ve a blister. Look. Brann says that it’s from holding it wrong. I’ve shown it to several people.'], ['raised:yes', 'The bridge is up. I find that I walk to the end of the west street, and look at the back of it.']],
  marrow: [['crumb:all', 'I heard there was a motion. I heard you sat on it. We’d have managed, you know. That’s what frightens me. We’d have just managed.'], ['crumb:cut', 'It’s off. The pipe. I went down and put my hand on it. I thought, well, that’s that, then. I’d greased it and all.']],
  nettle: [['crumb:cut', 'I’m not short. …There. That’s what your lot have taught me.']],
  ulric: [['ulric:said', 'I’ve eaten an egg. I mention it because I nearly didn’t, and somebody looked at me.'], ['store:joined', 'Ember has a column for “too proud”. It’s the most accurate instrument I’ve ever seen. I’m on it. I disputed that. I lost.'], ['table:laid', 'I’ve been to supper. With people. I had been going to bring a book.']],
  odile: [['store:open', 'They came back Friday. I said they would. I’d saved them the shelf. …I’m not buying any more. I’m minding it. It’s a different word.'], ['store:joined', 'They write SMALL. I said, “If you’re going to be that sorry about it, use a bigger pen.” They’ve got me a chair.'], ['store:shut', 'We’ve never discussed it, you and me. I like that in a person.']],
  perrin: [['stamp:taken', 'I’ve gone straight, friend. It’s very narrow.'], ['stamp:ours', 'Ten! All different! I did one for a cat. Nobody’s queried it.'], ['stamp:turned', 'I’m under the line now. It’s roomier. You get a better class of person. …It’s all right. You did say who you worked for.']],
  corra: [['corraHome:post', 'You’ve a drip in your back kitchen. I’ve put a cup under it. I’ve called it “rent”.'], ['corraHome:place', 'I’m on the seven. I walk past that board just to see it. “Brindle.” It’s got a very straight back, written down.'], ['slip1:lost', 'I hear nobody’s in, when you knock. It’s a wonder you ever deliver a thing.']],
  fen: [['fenRests:yes', 'I slept for nineteen hours. Nobody died. I’m trying not to take it personally.'], ['order:sold', 'You stood up there and read it out. I heard it from in here. I’d somebody’s heart in my hand, and it went faster.'], ['table:laid', 'I called Vesna Hask a coat-stand, and they’ve sent me soup. In a flask. It’s got a crest on.']],
  quill: [['triage:right', 'It’s still true. It’s always the ones who say “after you”. I’ve started saying it back, and seeing who falls over.'], ['nightBy:key', 'I counted how long nobody breathed for. When you held it up. I didn’t like what I got.'], ['nightBy:bell', 'Four hundred people said they were short. Out loud. I’ve got it written down as one thing.']],
  brann: [['behind:good', 'I’ve been behind it, and I’ve come out again. There’s a boy of fourteen who’s owed a sit-down. I’m having it for him.'], ['behind:out', 'You called me out. I’d have stopped in there, you know. I’d have said I nearly had it till it had me.']],
  tamsin: [['step:open', 'We’ve got eleven. I’ve done a rota for the kettle. This is the best day’s work I’ve ever had, and nobody’s posted anything.'], ['found:yes', 'I did say. I said by Lantern Night. …I’ve been thinking, though. You must have been ever so tired.']],
  rosamund: [['west:held', 'I sang the whole of the long one. All the verses. You were a street ahead of me and you never once told me I was flat.'], ['west:back', 'I miss the west street. It had good handles.']],
};
/** To someone who keeps knowing. */
export const UNCANNY = {
  quill: 'You said “bless you” before I sneezed. I’ve got it written down. That’s five things.',
  dmitri: 'You laughed before the end. Yesterday. Nobody’s ever laughed before the end. I’ve only just made it up!',
  ulric: 'You put your hand out for the pencil before I’d dropped it. I’ve been thinking about that a good deal. I would like it not to be anything.',
  vesna: 'You turned round before I’d called you. You do that. I’m a watchman. I notice who isn’t surprised.',
  corra: 'You look at me like somebody who’s seen the end of it. Well? Don’t tell me. …Was I all right?',
  hollis: 'You finished my sentence! I hadn’t decided how it ended! Do you know how rude that is? Do it again.',
  kesh: 'You’re very patient with us, all of a sudden. It’s how one is with people who are about to be told something.',
  fen: 'You had the bandage in your hand. Before he’d come round the corner. Before he’d FALLEN. Don’t. I haven’t time to be frightened of you.',
  casimir: 'I have the oddest feeling, courier, that you’ve forgiven me for something, and that I haven’t done it yet.',
  tamsin: 'You always go round the loose cobble. I said, which one’s loose? And nobody knew. And then it went.',
  bastien: 'How did you know I was behind the barrel? I’ve never BEEN behind the barrel.',
  rosamund: 'You said goodnight to me by the fourth lamp, and it hadn’t gone out yet. You were ever so gentle about it.',
};
