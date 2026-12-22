// What people say about being hit with a sword by a friend. No DOM.
//   hi: as you square up   won: you beat them   lost: they beat you   gone: nobody says it, because you ate them
//   say: in the middle of it, when they have been asked not to
export const RINGTALK = {
  reed: {
    hi: ['Mind the birds.', 'Again? Good. I was getting comfortable.'],
    won: ['Better. Your back foot is still a rumour.', 'I saw that coming. It came anyway.', 'You have stopped looking at the sword. Good.'],
    lost: ['You were thinking about lunch.', 'You waited. Then you waited a bit more.', 'It is all right. Reeds fall over all day.'],
    gone: 'You remember how she stood. For a while your feet do it by themselves.',
    say: ['Feet.', 'Feet!', 'Not those feet.', 'Are you eating enough?', 'The heron would have had you there.', 'I am not angry. I am a bird.'],
  },
  toad: {
    hi: ['Take your time.', 'I have cleared the afternoon.'],
    won: ['Point. Yours.', 'I will have to think about that one.', 'Fair. I checked twice.'],
    lost: ['Point. Mine. I am sorry. It was.', 'You interrupted.', 'You moved. I did say.'],
    gone: 'It is very quiet. You find you have been fair to yourself, on the whole.',
    say: ['One moment.', 'I am still considering the last one.', 'Noted.', 'Objection.', 'Do not rush me.', 'Where was I?'],
  },
  abbot: {
    hi: ['Peace be on you. Guard up.', 'Forgive me in advance.'],
    won: ['I am dented, and grateful.', 'The bell is ringing. Nobody has rung it.', 'A clean hit. I felt it in the crypt.'],
    lost: ['Go gently. I did not.', 'There is always another service.', 'You will want ice. There is a font.'],
    gone: 'You hum something slow. You do not know where you learned it.',
    say: ['Let us breathe.', 'Mind the vase.', 'Third bell is the big one. I always say.', 'Bless you.', 'Has anyone seen the novices?'],
  },
  cook: {
    hi: ['Wash your hands.', 'You are too thin to fight. Come here.'],
    won: ['Well. Somebody has been eating properly.', 'I let that one go. I had something on the stove.', 'Good. Now you can peel.'],
    lost: ['Overdone.', 'You left yourself open like a cupboard.', 'Sit. Eat something. Then we will talk about your left side.'],
    gone: 'You catch yourself tasting the air for salt.',
    say: ['Have you eaten?', 'That is my good ladle.', 'Do not drip on that.', 'Who left this out?', 'You will spoil your supper.', 'More salt.', 'I have a pan on.'],
  },
  thread: {
    hi: ['We discussed it. We would love to.', 'Which of us would you like first?'],
    won: ['One of us saw that. The other is going to hear about it.', 'We agree. That was yours.', 'You looked at both of us. Nobody does that.'],
    lost: ['Behind you.', 'We said left. We did both say left.', 'You beat one of us, if that helps.'],
    gone: 'For a moment you are standing on both sides of the ring.',
    say: ['No, after you.', 'I was going to say that.', 'You were not.', 'Left.', 'His left.', 'We are not arguing.'],
  },
  puppet: {
    hi: ['Hello! It is me holding it this time!', 'I have been practising falling over!'],
    won: ['I fell over on purpose! Mostly!', 'Oh, well done! Was that you or me?', 'I think I moved my own elbow!'],
    lost: ['I won! What happens now?', 'Are you all right? I am so sorry! I am so pleased!', 'Nobody helped me! Did you see?'],
    gone: 'Your arm lifts a little, as if somebody up there had thought of something.',
    say: ['Hello!', 'Is this the bit where I jump?', 'I like your sword!', 'Wait, which arm?', 'Up here, dear.', 'This is my favourite part!'],
  },
  lamp: {
    hi: ['Shall I turn it up?', 'Stand where I can see you. That is anywhere.'],
    won: ['You put your hand straight through the glare.', 'I landed. Did you see? You made me land.', 'I will need more oil.'],
    lost: ['You were looking at the light. I was not in it.', 'It gets everybody. It is a lamp.', 'Rest your eyes. All of them.'],
    gone: 'You are a little brighter than you need to be. Moths notice.',
    say: ['Look at this one.', 'Not that one.', 'Is it too bright?', 'I can do blue as well.', 'Do not look directly at the sword.'],
  },
  moth: {
    hi: ['Are you watching? Then I will begin.', 'I have been ready since Tuesday.'],
    won: ['You were supposed to clap first.', 'That was not in the script. I am keeping it.', 'Again? From the top? With feeling?'],
    lost: ['Thank you. Thank you. No, stay down, it looks marvellous.', 'I had a whole third act.', 'You believed the second one. Everyone does.'],
    gone: 'You bow. There is no reason to. It is quite a good bow.',
    say: ['Line?', 'Do not look away.', 'This is the good bit.', 'And turn.', 'They will talk about this.', 'I do my own stunts.'],
  },
  first: {
    hi: ['Oh, all right. I was only sitting.', 'You again. Me again.'],
    won: ['That is how I used to do it. No. You do it better.', 'I am not even hungry afterwards.', 'Help me up. Take your time.'],
    lost: ['Do not sit down there. You will never get up.', 'I have had longer to practise. That is all it is.', 'You will get it. I am in no hurry for you to.'],
    gone: 'The chair is empty. It creaks, once, when you win.',
    say: ['Sit down.', 'I did that once.', 'You must be full.', 'That was a good year.', 'Mind the chair.'],
  },
  horse: {
    hi: ['Am I early? I am never early!', 'I will start from over there. No, further. No, further.'],
    won: ['You stood still! Nobody stands still!', 'I shall go round and come at it again. In a week.', 'Bravely stood. I went straight past you, mostly.'],
    lost: ['Did I get you? I could not see. I had my eyes shut.', 'That was a charge! That was an actual charge!', 'I would help you up, but I cannot stop.'],
    gone: 'You arrive everywhere a little out of breath.',
    say: ['Which way was it?', 'Mind out!', 'I am coming back!', 'Hold that thought!', 'Did they start without me?'],
  },
  pen: {
    hi: ['Dear opponent.', 'I wrote ahead. Did you not get it?'],
    won: ['I will put that in writing.', 'Returned to sender. Very neat.', 'I had a reply ready. It was a good one.'],
    lost: ['Yours, sincerely.', 'You did not read it to the end.', 'There was a P.S.'],
    gone: 'You start a letter in your head. You do not know who it is to.',
    say: ['Further to my last.', 'No reply needed.', 'Sign here.', 'It must have crossed in the post.', 'I enclose the following.'],
  },
  house: {
    hi: ['Wipe your feet.', 'I have kept your room as you left it.'],
    won: ['Well. You will be wanting a late breakfast.', 'That will come off the deposit.', 'You have your own key, I see.'],
    lost: ['Lights out at ten.', 'No swords after supper. It is on the door.', 'There is an extra blanket in the cupboard.'],
    gone: 'You feel that you ought to put a light on for somebody.',
    say: ['Not on the carpet.', 'Quiet, please, there are guests.', 'Breakfast is at seven.', 'Who left that window open?', 'Mind the step.'],
  },
  pell: {
    hi: ['I am only here for the sword.', 'This does not count as catching you.'],
    won: ['I am writing that down.', 'It still fits, you know. The scabbard.', 'You did not even look out of breath. Do you breathe?'],
    lost: ['I have got it! No. You can have it back.', 'I had a speech for this and it has gone.', 'Is that it? Are you letting me? Do not tell me.'],
    gone: 'Somewhere on the coast road, somebody drops a scabbard and says a word.',
    say: ['Is that the sword?', 'Hold still.', 'I walked here.', 'It would only take a minute.', 'I brought sandwiches.'],
  },
}; // prettier-ignore
export const SOME = {
  won: ['Nobody clapped. Nobody was there. It was good, though.', 'That is that, then.'],
  lost: ['The sand is quite comfortable, once you are down there.', 'It was only for fun. You check, and it was.'],
};
