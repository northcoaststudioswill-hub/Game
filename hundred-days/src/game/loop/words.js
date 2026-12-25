/** Waking again. Plain, dry, warm. */
const p = (...a) => a.join('<br><br>');
/** What’s still in her ears, by the last page of the life before. */
const EAR = {
  'list-gate': 'You’d have liked to give somebody those three hours.', 'list-line': 'You can still feel a hand in each of yours. You’ve got a fist shut on nothing.', 'list-home': 'It’s so quiet that you hold your breath. Then somebody drops a pan, over the road, and swears, and you could kiss them.',
  'share-hungry': 'It was all so fair. You’re starving.', 'share-passed': 'Your hand’s still open. You were waiting for it to come round.', 'share-round': 'You reach for the bag. It’s empty. It’s a great weight off, and you lie there, missing it.',
  'mend-broken': 'You’d been just about to hold the light.', 'mend-open': 'You could draw it, now. All of it, with the small wheels.', 'mend-after': 'You feel quite well. It’s the best you’ve slept in a month. You wonder who won.',
  'none-door': 'It smells of nobody’s coat but your own.', 'none-post': 'You’d four doors left.', 'none-knock': 'You knock on the wall, twice, before you know that you’re doing it. Nobody’s going to answer. It’s seven in the morning, and they’ve no idea who you are.', both: 'You were in the middle of a sentence. It wasn’t yours.',
};
/** The first morning, by how the last life went and how many there have been. Returns [title, sub, html, button]. */
export function waking(L) {
  const n = L.life, last = L.lives[L.lives.length - 1], early = last && last.day < 100, sub = 'Day 1 · seven in the morning · again';
  const how = !last ? '' : last.ending === 'still' ? 'You put the other foot down. It’s your own floor.' : early ? 'You’re lying in your own bed, on your own side of it, with every limb you started with.' : `The last tick, and the silence after it, and then the kettle. ${EAR[last.ending] || ''}`.trim();
  if (n === 2) return ['The Commons Post', sub, p(how, 'The Post closed last night, for good. You’d swept up. You’d hung up your whistle. You know this, because you’ve done it before; and there, at the back of the top shelf, is one parcel.', '<b>HELD. INSUFFICIENT POSTAGE.</b> The stamp is forty-one years old. You could tell them what’s in it.', 'There’s something in your hand. It’s a winding key, as long as your arm. Nothing else came with you. Out of the window the grey is back on the hills, where it started. <b>One hundred.</b>'), 'Get up, then'];
  if (n === 3) return ['The Commons Post', sub, p(how, 'The parcel. The whistle. The key in your fist. You lie there a moment and do the names, in order, so as not to say one to somebody who hasn’t told you it yet.', `You’ve had ${n - 1} goes at this. You’re the only one keeping count.`), 'Get up'];
  return ['The Commons Post', sub, p(how, [`Life number ${n}. The parcel’s on the shelf. Nobody has touched it but you.`, 'You could do this street with your eyes shut. You did, once, for a morning, to see.', 'There’s a crack in the ceiling, shaped like the canal. You’ve never told anybody. It’d take too long to explain.'][n % 3]), 'Get up'];
}
/** For a life that ended before its time. */
export const CUT = {
  still: ['Stopped', ['You’re still there. You’re on one foot, with the bag swung out behind you, and if anybody could get to you they’d say you looked as if you had somewhere to be.', 'The hundred days went on without you. Tamsin did the round. On the last night somebody lit a lantern and let it go in your direction, and it got as far as you, and stopped.']],
  duel: ['Run down', ['You’d been told it was that sort of fight. You’d said that you knew.', 'They took the key out of your hand, and couldn’t get it to turn anything.']],
  grey: ['Held', ['They didn’t hurt you. One of them took you by the sleeve, quite gently, the way you’d stop somebody who was about to step in front of a cart. And you were stopped.', 'There are three of you standing there now. Yours is the one with the scarf. It’s the only colour in the street, and it stayed that colour for a good while.']],
  broken: ['Return to sender', ['Nobody found you till the morning. You had other people’s letters in your bag, and they were delivered, late, by somebody else.']],
};
/** A flicker: someone she was close to, in another life. By the cast's keys; said once, the first time they talk. */
export const FLICKER = {
  brann: 'Have you been in the shop before? …Only I’d put a hook up for you. I don’t know why I’d have done that.',
  ione: 'You’ve a step I know. It’s in — hang on. No. It’s gone.',
  fen: 'You look tired. How do I know that’s not how you always look?',
  odile: 'I was about to give you a discount. I’ve never seen you before in my life. Move along.',
  perrin: 'Friend! …I call everyone that. It’s the first time it’s come out as if I meant it.',
  lunet: 'That cuff’s been mended. That’s my stitch. I’ve never… that is my stitch.',
  hollis: 'I dreamt I read you a whole chapter and you didn’t fall asleep. It was a very good dream.',
  ulric: 'I had you down as a stranger. I’ve just crossed it out. I’d like to know on what evidence.',
  vesna: 'Do I owe you an apology? I’ve woken up feeling that I owe somebody an apology.',
  rosamund: 'I’ve tried your door. I must have. I know which way it sticks.',
  dmitri: 'Stop me if you’ve heard this one. …You have. You’ve got the face of somebody who’s heard it.',
  kesh: 'There you are. …I beg your pardon. I don’t know who I thought you were. I was so sure of it.',
  bastien: 'Did we race? I feel as if we raced. I feel as if I LOST.',
  quill: 'I counted you already. That’s funny. I haven’t counted anybody yet.',
  tamsin: 'I was going to be late. I ran. And then I thought, late for what?',
  casimir: 'Forgive me. For an instant I had the distinct impression that you’d once held my sleeve.',
  penwick: 'Oh, my dear, how good of you to — have we met?',
  corra: 'You again. …No. Not again. Why’d I say again?',
  marrow: 'You’ll be the one who’s sorry it took so long. Don’t know where I got that.',
  jory: 'I KNOW YOU. I don’t know you. Do I know you?',
  nettle: 'Sit down, you’re late, it’s going cold. …Now who on earth are you?',
  osric: 'You. You told me it’d turn. …Somebody did.',
  mina: 'You’ve dusted for me, dear. Haven’t you? You didn’t lower your voice.',
  dob: 'Saved you the dry end. Funny.',
};
/** What she can say to someone about it. They never believe it; some of them don't mind. */
export const REMEMBER = 'You remember this';
