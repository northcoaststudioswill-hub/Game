/**
 * The dead-letter crate: ten letters from the back of the Post that never found anybody. The courier
 * doesn't open them. She has the outside, whatever the plaza can tell her, and her legs: she takes one in
 * her coat pocket (it costs no room in the bag), shows it to people, and when she thinks she knows whose it is she walks up and says so.
 *
 *   look    how the envelope is drawn (paper.js)      seen   what there is to notice on it
 *   ask     who has something to say about it: [what they say, what she writes down]
 *   think   what she writes at the bottom once she has asked enough
 *   who     whose it is                                scene  what happens when they have it (a campaign scene)
 *   read    the letter itself, for a door that nobody will answer      after  the last line in the journal
 * Years in the city have names, not numbers.
 */
import { HAND } from './paper.js';
import { CAST, KEY_OF } from '../cast.js';

const two = (S) => S.sallow !== 'made';

export const DEAD = [
  {
    id: 'window', day: 6, title: 'The landing window',
    look: { hand: 'mum', to: ['To whoever it was', 'that broke the landing window'], stamp: { motif: 'bell', c: '#7a6a24' }, mark: 'YEAR OF|THE FOG', held: 'NO NAME', corner: 'from the top floor, Clockmaker Court', seed: 11, paper: '#e8dcc2' },
    seen: ['A round, careful hand, the kind that rules its lines first and rubs them out after.', 'Year of the Fog: that’s the winter before last.', 'It smells of soap, and of window putty.'],
    ask: {
      vesna: ['That’ll be our stairs. The landing window went, the winter before last. A hoop, by the look of it. I never found out whose. I didn’t look very hard.', 'Vesna: the window at Clockmaker Court, two winters ago. A hoop did it.'],
      hollis: ['The top floor? That’s over my head. There was a mother, and there was running. Constant running! And then one week there was only the one pair of feet, and they were very quiet.', 'Hollis: a mother and a runner lived up there. Then only the runner.'],
      quill: ['I know who goes up by the back stairs so as not to go past that window. I said I wouldn’t tell. …It’s somebody with a list.', 'Quill: whoever did it still uses the back stairs, and has a list of things to do.'],
      tamsin: ['I know that hoop. I’ve raced that hoop.', 'Tamsin has raced that hoop.'],
    },
    think: 'Somebody young, who runs everywhere, and lives at Clockmaker Court, and has lost their mother.',
    who: ['bastien'],
    scene: [
      { do: 'give' },
      ['bastien', 'Where did you get that? That’s her writing. That’s how she does a W.', 'It’s been on a shelf. It hadn’t got a name on.'],
      ['-', 'They sit down to open it. Straight down, on the ground, where they’re standing.', 'Wait'],
      ['-', '“To whoever it was. I know it was you. I’ve known since the noise. I’m not cross. It was a horrible window, and now it lets the light in. I only want you to know that you can come up by the front stairs. Mum.”', '…'],
      ['bastien', 'She knew. She KNEW. I went round the back for a month! …“Whoever it was.” She was being funny. She was being funny, and it’s taken me two years.', '…'],
      ['bastien', 'It was on my list. Say sorry for the window. I’ve got to cross it off, now, and I don’t know what to do with my hands.'],
    ],
    read: '“To whoever it was. I know it was you. I’m not cross. I only want you to know that you can come up by the front stairs. Mum.”',
    after: 'Bastien goes up by the front stairs now. The whole Court can hear it.',
  },
  {
    id: 'rogue', day: 6, title: 'The Rogue, The Stalls',
    look: { hand: 'pell', to: ['The Rogue,', 'The Stalls'], stamp: { motif: 'cog', c: '#8c3b2a' }, mark: 'YEAR OF|THE MICE', held: 'WE HAVE THREE', seed: 23, thick: true, paper: '#f0e6cf' },
    seen: ['“The Rogue” has a capital R. It’s been given some care.', 'There’s something small and hard inside, like a key. It’s much too small for a door.', 'Year of the Mice: that’s only last winter. He paid the postage in farthings.'],
    ask: {
      odile: ['A rogue. On the stalls. You’ll have to narrow it down. …It isn’t me. I’ve never given a guarantee in my life, so nobody’s ever been disappointed.', 'Odile: “It isn’t me. I’ve never given a guarantee.”'],
      lunet: ['Old Mr Pell used to say that. “That rogue,” he’d say, the way you’d say “that rascal”. He’d bought a wall clock he couldn’t reach. He used to come and tell me the time.', 'Lunet: it sounds like old Mr Pell, who bought a wall clock.'],
      ione: ['That’s a clock key in there. Wall clock, eight-day. I hung one for an old fellow last winter. He said it was guaranteed for life. I said, whose?', 'Ione: the thing inside is a wall-clock key. It was “guaranteed for life”.'],
      dmitri: ['Pell! He had a clock that struck eleven at a quarter past four. He said it was the only thing in the house with a sense of humour, and he was including me.', 'Dmitri: Mr Pell was fond of that clock. It was never right.'],
    },
    think: 'Somebody at the stalls sold an old man a bad clock, with a very good guarantee.',
    who: ['perrin'],
    scene: [
      { do: 'give' },
      ['perrin', '“The Rogue.” Well, friend, that could be any number of — oh. It’s the clock. It’s the old boy, about the clock.', 'Aren’t you going to open it?'],
      ['perrin', 'He’ll want his money back. He’ll be quite right. I told him it was guaranteed for life. I could hear it limping while I said it. You read it, friend. Do it fast.', 'Read it'],
      ['-', '“To the Rogue. It stopped on Tuesday. I expect to stop myself on about the Friday, so you were quite right, it was for life. I’ve no complaints. It was company. I never had anything on the wall before that answered back. The key’s enclosed. Somebody else might like it. Yrs, A. Pell.”', '…'],
      ['perrin', '…He isn’t asking for anything. There’s always something they’re asking for. I’ve looked on the back.', '…'],
      ['perrin', 'A satisfied customer. I’ve never had one in writing. …I’m shutting for ten minutes, friend. Turn the sign round, would you? It’s the side I never use.'],
    ],
    read: '“It stopped on Tuesday. I expect to stop myself on about the Friday, so you were quite right, it was for life. I’ve no complaints. It was company. Yrs, A. Pell.”',
    after: 'Perrin keeps the clock key on the same string as the first spoon.',
  },
  {
    id: 'friday', day: 6, title: 'Fridays',
    look: { hand: 'table3', to: ['The one who does the jokes,', 'Fridays'], stamp: { motif: 'none', c: '#6b3f63', value: 'FRI' }, mark: 'YEAR OF|THE EELS', held: 'THIS IS NOT A STAMP', seed: 37, soot: '#4a2c1066', paper: '#e6d3ae' },
    seen: ['Where the stamp should be there’s half a ticket. THE SLACK SPRING. FRIDAY. ONE, STANDING.', 'He pressed so hard that the pen’s gone through twice. There’s a boot-print on the back, as if he’d dropped it and then had to chase it.', 'Year of the Eels: before you were born.'],
    ask: {
      kesh: ['The Year of the Eels. Forty-five years ago, then. Fridays at the Spring there was a turn. I went once. There was a man at table three who laughed before the end of everything.', 'Kesh: forty-five years ago. On Fridays The Slack Spring had “a turn”. A man at table three laughed too soon.'],
      ione: ['That’s an old Friday ticket. The hook’s still up there in the ceiling, over the fire, where they hung the lamp for whoever was on. It’s a good hook.', 'Ione: there was a lamp, by the tavern fire, for whoever was on.'],
      brann: ['I was a lad. They’d not let me in. You could stand at the window, and see somebody’s back, and forty people crying.', 'Brann: one person, standing up, and forty people crying with laughing.'],
      odile: ['My mother shut early on Fridays. She’d come home with a stitch, and she never could tell you what at. “It’s how they say it,” she’d say.', 'Odile: “It’s how they say it.”'],
    },
    think: 'Whoever stood up on Fridays and told jokes would be well over eighty by now. They might still be telling them.',
    who: ['dmitri'],
    scene: [
      { do: 'give' },
      ['dmitri', 'That’s one of my tickets! I drew those! That’s meant to be a bishop. Where’s it been?', 'At the back of the Post. It hadn’t got a stamp on.'],
      ['dmitri', 'Somebody wants their money back. After forty-five years! Well, they’ve a strong case. Go on, then. With expression.', 'Read it'],
      ['-', '“Dear Friday. I laughed in the wrong place, and you looked at me, and I’d like to apologise. I would also like to know how the one about the bishop ends. I could come next week. I’ve nothing on. I could come any Friday. Respectfully, Table Three.”', '…'],
      ['-', 'Dmitri doesn’t say anything funny. It goes on for some time.', '…'],
      ['dmitri', 'Forty years we were married. He never told me he’d written. He came back the next Friday and I said, “Oh, it’s you,” and he went the colour of a brick. He must have thought I’d had it. …He must have thought that was my answer.', '…'],
      ['dmitri', 'I never did tell him how it ends. I thought, if I tell him, he’ll stop coming.'],
    ],
    read: '“Dear Friday. I would like to know how the one about the bishop ends. I could come next week. I could come any Friday. Respectfully, Table Three.”',
    after: 'Dmitri has put the letter in with the plums, so that it’ll keep.',
  },
  {
    id: 'bakery', day: 18, title: 'Over the bakery',
    look: { hand: 'brother', to: ['The small one,', 'over the bakery'], stamp: { motif: 'lamp', c: '#3a4148', value: 'W' }, mark: 'YEAR OF|THE BELLS', held: 'NO BAKERY', seed: 41, paper: '#dcd8cf' },
    seen: ['There’s no stamp. It’s been franked with a lamp over a bar. That’s the Watch’s mark, but not the one they use now.', 'The ink has dried thick and brown, as if it had been warmed up to write with.', 'Year of the Bells: thirty years ago. The clock on the postmark says ten to six in the morning.'],
    ask: {
      rosamund: ['That’s night-watch ink. It goes like that about four o’clock, when it’s frozen in the bottle. You warm it under your arm. So they were on post, whoever they were. And bored.', 'Rosamund: written on night duty, at about four in the morning, in the cold.'],
      kesh: ['There was a bakery where the Court is now, and a family over it. Two children. The elder one went into the Watch. The small one used to salute people. The lamplighter. The cat.', 'Kesh: two children over the bakery. One joined the Watch. The small one saluted everybody.'],
      casimir: ['Thirty years ago. A young watchman stopped at his post, that winter. My father gave the family a medal. I believe they’d have preferred the watchman.', 'Casimir: a watchman stopped at his post that winter. The family got a medal.'],
      ulric: ['The bakery was pulled down in the Year of the Hats. The tenants were given rooms in the building that replaced it. People don’t go far, courier. I’ve a map.', 'Ulric: the people from over the bakery live in Clockmaker Court now.'],
    },
    think: 'The small one would be grown up, and living at Clockmaker Court. I wonder if they still salute.',
    who: ['vesna'],
    scene: [
      { do: 'give' },
      ['vesna', 'That’s our old frank. They changed it when… Where did you get this?', 'It’s for the small one, over the bakery.'],
      ['-', 'Vesna reads it standing to attention. About half way down, Vesna stops standing to attention.', 'Wait'],
      ['vesna', 'He says it’s cold. He says it’s cold, and nothing ever happens, and he’s counted the railings twice. And would I save him the end of the loaf, because he’s off at six.', '…'],
      ['vesna', 'They gave us a medal. It says “Steadfast”. I’ve been trying to be that for thirty years. …He wasn’t being steadfast. He was waiting for his breakfast.', '…'],
      ['vesna', 'I did, you know. Save it. I had it in a cloth. …Thank you, courier. I think I’m going to sit down on duty. I’ve never tried it.'],
    ],
    read: '“It’s cold and nothing ever happens. I’ve counted the railings twice. Save me the end of the loaf. I’m off at six.”',
    after: 'There’s the end of a loaf, in a cloth, on the Watch House sill. Nobody is allowed to move it.',
  },
  {
    id: 'hands', day: 18, title: 'The young Mender',
    look: { hand: 'ada', to: ['The young Mender', 'with the wet hands'], stamp: { motif: 'key', c: '#2f6f74' }, mark: 'YEAR OF|LONG RAIN', held: 'MENDER’S SHUT', seed: 53, paper: '#f2ead6' },
    seen: ['It’s addressed by somebody who never caught the name, and was sorry about it.', 'It smells of lavender, and of the stuff they scrub floors with.', 'Year of the Long Rain, twelve years ago. There’s a line in Anselm’s pencil: “Shut a month. The new one’s taking it hard.”'],
    ask: {
      quill: ['That’s the year before me. …We don’t do that year, at home. If you ask about it, somebody gets up and washes the plates.', 'Quill: at Sundial House nobody will talk about that year.'],
      kesh: ['Somebody I brought up came home, one night that autumn, and stood at the tap until it ran cold. I said, what have you spilt? They said, nothing. I said, then leave off.', 'Kesh: somebody they’d brought up came home that autumn, and couldn’t stop washing their hands.'],
      lunet: ['I did the widow’s blacks, that year. It was the young one she was sorry for. “They’d only gone to wash,” she said. “He thought it was such nice manners.”', 'Lunet: a widow. “They’d only gone to wash.” She was sorry for the Mender.'],
    },
    think: 'It’s still the same Mender. They wouldn’t be so young now.',
    who: ['fen'],
    scene: [
      { do: 'give' },
      ['fen', 'Put it down there, I’ll get to — “with the wet hands”.', 'Fen?'],
      ['fen', 'I was gone a minute. I was gone a MINUTE. I’ve written to her. I write to her every year, and I’ve never sent one. What does she… no. Don’t. …Has she put his name?', 'She’s put his name.'],
      ['-', '“Joseph said I was to write to you, if it came to it. He said you’d lovely cold hands, and you talked to him as if he’d be there tomorrow. He was sorry you’d stepped out. He wanted to tell you that he wasn’t frightened, because he could see you were going to be. With thanks, Ada Thorn.”', '…'],
      ['-', 'Fen holds out both hands, and looks at them, fronts and then backs, the way they’d look at somebody else’s.', '…'],
      ['fen', 'I’ve had hold of the wrong end of that for twelve years. …I’ve got a patient. Would you tell them I’m washing my hands? Tell them I’ll be a minute. Tell them it’s all right. It’s only a minute.'],
    ],
    read: '“He was sorry you’d stepped out. He wanted to tell you that he wasn’t frightened, because he could see you were going to be. With thanks, Ada Thorn.”',
    after: 'Fen washes their hands with the door shut, now. It takes a minute.',
  },
  {
    id: 'share', day: 22, title: 'The two of you',
    look: { hand: 'sallow', to: ['The two of you,', 'to share'], stamp: { motif: 'cog', c: '#8c3b2a', value: '' }, mark: 'YEAR OF|2 SUMMERS', held: 'WHICH TWO?', seed: 61, sewn: true, thick: true, paper: '#efe3c6' },
    seen: ['It’s been sewn shut, all the way round, in red. The stitches are tiny, and dead even, until the last side.', 'There’s something soft inside, folded flat.', 'Year of the Two Summers: six years ago. She’d run out of stamps, by the look of it. That’s a button.'],
    ask: {
      tamsin: ['There’s two in our house who only had the one coat between them, when they were little. My mum told me. They used to go to school turn and turn about.', 'Tamsin: two people at Weller House once shared a coat.'],
      vesna: ['Six years ago one of mine missed the end of somebody. They were out on the west street. I’d signed the rota. …I don’t know that it’s the same thing. I think about it, that’s all.', 'Vesna: six years ago, one of the Watch was on shift when somebody at home stopped.'],
      penwick: ['Elspeth had her hems done by an old lady who used that stitch. Red, on the inside, where nobody would see. She’d two children, I think. One was always cold and one never was.', 'Penwick: an old seamstress, with two children, one always cold.'],
    },
    think: 'Two people at the same address. Two people who’d need to be asked at the same time, and wouldn’t like it.',
    who: ['lunet', 'rosamund'],
    first: {
      lunet: [['lunet', 'That’s Mother’s stitch. That’s Mother’s stitch, all the way along to the… and then it goes off. That’s when her hands… It says “the two of you”.', 'It does.'], ['lunet', 'Then I can’t open it by myself, can I? It says to share. …You’d better go and ask next door.']],
      rosamund: [['rosamund', 'I’d know that red anywhere. It’s in the seat of every pair of trousers I own. …“The two of you.” Well. I’m only the one.', 'There’s the other side of the wall.'], ['rosamund', 'There is. You’d better take it to Lunet. Say I’ve seen it. Don’t say how I looked.']],
    },
    scene: [
      { do: 'give' },
      (S, C) => (C.G.courier.dead.with === 'lunet' ? ['lunet', 'Rosamund’s seen it? What did they say? What was their face like? …Never mind. I’ll get my scissors.', 'Go with them'] : ['rosamund', 'Lunet sent you round? Lunet did? …I’ll put my boots on. No. I’ll go in my socks, it’s only next door.', 'Go with them']),
      ['-', 'They open it on the step at Weller House, starting from opposite ends. It’s a pair of mittens, cut out of a child’s coat. One each.', '…'],
      ['-', 'There’s a scrap of paper pinned in the thumb. “Whoever’s warmest, give the other one the coat. I never minded who was there. I knew where you both were.”', '…'],
      (S, C) => (C.G.courier.dead.with === 'lunet' ? ['lunet', '“I knew where you both were.” …I said a thing to Rosamund, courier. Six years ago, in that doorway. I’m going to go and un-say it.'] : ['rosamund', 'I was on the west street. I’ve been on the west street for six years, more or less. …I might come in, now.']),
    ],
    flags: (S) => (two(S) ? { sallow: 'made' } : null),
    read: '“Whoever’s warmest, give the other one the coat. I never minded who was there. I knew where you both were.”',
    after: 'They wear one mitten each.',
  },
  {
    id: 'mitten', day: 42, title: 'The boy with one mitten',
    look: { hand: 'nurse', to: ['For the boy with one mitten.', 'When he’s old enough to ask'], size: 0.115, stamp: { motif: 'well', c: '#48607a' }, mark: 'YEAR OF|THE PLUMS', held: 'REFUSED AT THE DOOR', seed: 71, thick: true, paper: '#dfe0cd' },
    seen: ['There’s something small and woollen in it. You can feel a thumb.', 'It was sent twice, to a good address on Crown Hill, and refused at the door twice. Somebody has blotted out the address.', 'Year of the Plums: forty-one years ago. The same winter as Kesh’s parcel.'],
    ask: {
      lunet: ['That’s a mitten. Left hand. And that’s Crown Hill wool, four-ply. You didn’t see that down here. It’d fit somebody about nine.', 'Lunet: a left mitten, in very good wool, for a child of nine.'],
      kesh: ['That was the winter of the trouble at the stools. Nineteen. Afterwards there were children sitting all along the Records steps, waiting to be fetched, and one of them wouldn’t open his hand.', 'Kesh: after the trouble at the stools, a boy on the Records steps wouldn’t open his hand.'],
      ulric: ['Refused at the door. There was only one house on the Hill that kept a man on purpose to do that. It’s in the wages book. “Door, refusing at: two shillings.” The old Assessor’s.', 'Ulric: only the old Assessor’s house kept somebody to refuse the post.'],
      vesna: ['Somebody told me a thing once, so I’d understand about queues. It isn’t mine to pass on. But I’d look for whoever can’t bear a crowd, and won’t say why.', 'Vesna: look for whoever can’t bear a crowd.'],
    },
    think: 'He’d be fifty now. He’d have grown up on the Hill, in that house. He’d still be frightened.',
    who: ['casimir'],
    scene: [
      { do: 'give' },
      ['casimir', 'I don’t, as a rule, accept anonymous — “with one mitten”.', 'It was refused. Twice.'],
      ['casimir', 'My father told me that she let go of my hand, and that she had been dismissed for it. I have always told it that way. I believe I’ve told it to you.', 'Open it'],
      ['-', '“Dear Master Casimir. They won’t let me up to the house. I want you to know that I didn’t let go. I had hold of you as tight as I could, and what I had hold of was the mitten. I went all through them, looking for the rest of you. I was never so glad in my life as when I saw you on those steps. You’ll have the other one. Nurse Bell.”', '…'],
      ['-', 'He puts his hand into it as far as it will go. It’s two fingers.', '…'],
      ['casimir', 'I have run a city, courier, on the understanding that people let go.', '…'],
      ['casimir', 'There’s a drawer. I know exactly which drawer. I never could think why I had only kept the one.'],
    ],
    read: '“I want you to know that I didn’t let go. I had hold of you as tight as I could, and what I had hold of was the mitten. Nurse Bell.”',
    after: 'There are two very small mittens on the Lord Assessor’s desk, holding down the papers.',
  },
  {
    id: 'no42', day: 42, title: 'No. 42',
    look: { hand: 'elspeth', to: ['No. 42.'], size: 0.2, stamp: { motif: 'bell', c: '#6b3f63' }, mark: 'YEAR OF|QUIET SNOW', held: 'NO SUCH NUMBER', seed: 83, paper: '#f2ead6' },
    seen: ['That’s the whole address: “No. 42.” Nothing on the plaza goes up to forty-two.', 'It’s the handwriting of somebody who makes lists. You’d bet the full stop was put in with a ruler.', 'Year of the Quiet Snow: four winters ago. It weighs nothing at all.'],
    ask: {
      ulric: ['There is no number forty-two. I’ve a table of streets. …It isn’t an address, courier. It has the look of an entry. It’s the next line of something.', 'Ulric: it isn’t an address. It’s a line in a list.'],
      perrin: ['Copperleaf paper! I sold her that ream. She’d write down what you’d charged her, and then she’d read it back to you. Terrifying woman. I miss her.', 'Perrin: the notepaper came from Copperleaf. A lady bought it.'],
      casimir: ['There was a hostess on the Hill who kept a list of everything her husband had mislaid. She used to read out the new ones at dinner. It was much the best part.', 'Casimir: a hostess who kept a list of everything her husband had lost.'],
      dmitri: ['She danced, that one, like somebody ticking things off. Lovely. He used to follow her round with his shoelace undone.', 'Dmitri: she danced. He followed her round with his shoelace undone.'],
    },
    think: 'So there were forty-one other things, and somebody had lost them all.',
    who: ['penwick'],
    scene: [
      { do: 'give' },
      ['penwick', '“No. 42.” That’s… that’s her four. She always closed the top of it.', 'What was forty-one?'],
      ['penwick', 'The music box. It stopped at forty-one. I thought she’d given up the list because I’d given up losing things. I was rather proud.', 'Open it'],
      ['-', 'It’s a page, cut out of a small book. “Things Auberon Has Lost. No. 42: his nerve. Found it this morning, down the back of the winter. He’ll be wanting it presently, and he won’t know where to look, so I’m putting it in the post. E.”', '…'],
      ['-', 'There’s nothing else in the envelope. Penwick turns it upside down, to be sure, and then closes one hand, quite carefully, as if there had been.', '…'],
      ['penwick', 'She’ll have known. She’ll have sat there, and known, and then she’ll have put her boots on and gone out in the snow to post it. So that it would come too late for me to argue.', '…'],
      ['penwick', 'I’ve got it now. Thank you. I do believe I’ve actually got it.'],
    ],
    read: '“Things Auberon Has Lost. No. 42: his nerve. Found it this morning, down the back of the winter. I’m putting it in the post. E.”',
    after: 'Penwick has started losing umbrellas again, and writing them down.',
  },
  {
    id: 'boy', day: 47, when: (S) => S.done.letter || S.missed.letter, title: 'The boy, the workshop',
    look: { hand: 'hale', to: ['The boy,', 'the workshop'], stamp: { motif: 'cog', c: '#7a6a24' }, mark: 'YEAR OF|THE PLUMS', held: 'WHICH BOY?', seed: 97, soot: '#3a2a1a77', paper: '#e6d3ae' },
    seen: ['There are filings in the fold. They come off on your thumb.', 'You’ve seen this hand before. It can’t do a K.', 'Year of the Plums. It was posted on the same day as Kesh’s parcel, and held on the same day.'],
    ask: {
      kesh: ['That’s Hale. He’d six apprentices, and he’d a name for every one of them, mostly rude. There was only one he called “the boy”. That’s how you could tell.', 'Kesh: it’s from old Hale. He had six apprentices, and only one was “the boy”.'],
      hollis: ['Apprentices, Year of the Plums! I’ve got the register! There are six, and a note. “The sixth is fourteen, and too careful.” Isn’t that good? TOO careful!', 'Hollis: the sixth apprentice was fourteen, “and too careful”.'],
      ione: ['The old hands used to talk about one of Hale’s. Thin as a rasp. They’d send him round the back of things.', 'Ione: a thin one, who got sent round the back of things.'],
    },
    think: 'He won’t be a boy any more.',
    who: ['brann'],
    scene: [
      { do: 'give' },
      ['brann', 'That’s his K.', 'It’s for the boy.'],
      ['brann', 'There were six of us. …No. No, it’s for me. Give it here. Not with these — wait. Let me do my hands.', 'Wait'],
      ['-', '“Boy. You’ll have worked it out by now, you were always quick. I ought to have told you what it was for, and I was ashamed to. I’ve had men thirty years at the bench who couldn’t have cut those ends so clean. I’d no right to ask you to do a wrong thing so well. There’s a hook by the window. It’s had your name on the back of it since your second week. O.H.”', '…'],
      ['brann', 'There’s a hook with nothing on it. I tell people that. If you ever want a trade, I say, there’s a hook. …I never once looked at the back.', 'Go and look'],
      ['-', 'You go together. There’s a little brass plate, so thick with dust that he has to do it with his sleeve, and then with his other sleeve. It’s spelled wrong. He says to leave it.', '…'],
      ['brann', 'Forty-one years I’ve been hanging my coat on the door.'],
    ],
    read: '“I’d no right to ask you to do a wrong thing so well. There’s a hook by the window. It’s had your name on the back of it since your second week. O.H.”',
    after: 'There’s a coat on the hook by the window, at Gearwright Hall.',
  },
  {
    id: 'labels', last: true, day: 44, title: 'Whoever is reading the labels',
    look: { hand: 'anselm', to: ['Whoever is reading', 'the labels'], stamp: { motif: 'well', c: '#a8321f' }, mark: 'THE POST|ITS LAST', held: 'POSTAGE PAID', seed: 101, paper: '#efe3c6' },
    seen: ['It was right at the bottom of the crate, under the lining paper, the right way up.', 'You know this hand. It’s on every pigeonhole you ever filled.', 'There’s only one person it could be for, when you think about it. You think about it.'],
    ask: {}, who: ['ilse'],
    scene: [
      ['-', '“Ilse. (If this isn’t Ilse, go and get Ilse.)<br><br>I’ve left these on the shelf on purpose. You’d have had the lot delivered in a week, and then what would you have done? I’ve seen you on a Sunday.', '…'],
      ['-', '“There’s no such thing as a letter that can’t be delivered. There’s only ones where nobody’s asked. I did mean to ask. It was the walking up to people that I never could do. You could. I used to watch you from the counter, knocking.', '…'],
      ['-', '“They’ll shut us, one of these days. I shouldn’t mind it. The Post was never the counter. It’s only somebody who’ll take a thing the last bit of the way.<br><br>Yours, while it lasted,<br>Anselm.<br><br>P.S. There was a ha’penny owing on this. I’ve put it in for you.”', 'Pin it up in the middle'],
    ],
    after: 'It’s pinned up in the middle of the wall.',
  },
];
/** What people say who have nothing to tell her about it. */
const SHRUG = ['No. It’s got a nice face, though, hasn’t it? For an envelope.', 'Not one I know. Hold it up to the light. …No, don’t. That’s cheating.', 'Can’t help you there. Somebody will. Somebody always does the crossword.', 'I’d know it if it was a bill.', 'That’s been a long time in a dark place. Poor thing.', 'I couldn’t tell you. Ask somebody older. Ask somebody nosier.', 'It isn’t for me. I’d have been better behaved.'];
const HANDS = { mum: { slant: -0.1, jit: 0.4, sp: 0.8, size: 0.92, ink: '#3b3f63', loop: true }, pell: { slant: -0.2, jit: 3.6, sp: 0.6, size: 1.06, ink: '#2a2230' }, table3: { slant: -0.1, jit: 2.6, sp: 0.6, size: 1, ink: '#14110f', w: 700 }, brother: { slant: -0.06, jit: 1.3, sp: 0.8, size: 1, ink: '#5b3a20', w: 600 }, ada: { slant: -0.3, jit: 0.5, sp: 0.4, size: 0.96, ink: '#4a3a5a' }, sallow: { slant: -0.05, jit: 1.1, sp: 1.2, size: 0.95, ink: '#6a2030' }, nurse: { slant: -0.24, jit: 0.8, sp: 0.4, size: 1, ink: '#27364a' }, elspeth: { slant: -0.05, jit: 0, sp: 1.4, size: 1, ink: '#1f1a38' }, anselm: { slant: -0.28, jit: 1.2, sp: 0.2, size: 1.08, ink: '#1f1712', w: 600 } };



Object.assign(HAND, HANDS);
const fresh = () => ({ opened: 0, L: {} });

export class Dead {
  constructor(game) { this.G = game; this.S = fresh(); this.with = null; }
  st(id) { return (this.S.L[id] ||= { at: 'shelf', asked: {}, wrong: {} }); }
  get placed() { return DEAD.filter((d) => ['done', 'left'].includes(this.S.L[d.id]?.at)); }
  /** Letters she has got down to: three to a layer, and one at the very bottom. */
  get known() {
    if (!this.S.opened) return [];
    const G = this.G, n = this.placed.length;
    return DEAD.filter((d) => G.day >= d.day && (d.last ? n >= 6 || (G.day >= 88 && n >= 4) : true) && (!d.when || d.when(G.campaign.S)));
  }
  get left() { return this.known.filter((d) => ['shelf', 'bag'].includes(this.st(d.id).at)); }
  /** The one she is asking about: one at a time, or they talk to each other. */
  get inBag() { return DEAD.find((d) => this.S.L[d.id]?.at === 'bag') || null; }
  take(id) { const was = this.inBag; if (was) this.st(was.id).at = 'shelf'; if (was?.id !== id) this.st(id).at = 'bag'; }
  /** What is written down about it so far. */
  notes(d) { const s = this.st(d.id), out = Object.keys(s.asked).filter((k) => d.ask[k]).map((k) => d.ask[k][1]); if (s.half) out.push(`${CAST[s.half].name.split(' ')[0]} knows it. It’s for the two of them.`); for (const k of Object.keys(s.wrong)) out.push(`Not ${CAST[k].name}.`); return out; }
  thought(d) { const s = this.st(d.id), n = Object.keys(s.asked).filter((k) => d.ask[k]).length; return d.think && (n >= 2 || Object.keys(s.wrong).length >= 2 || Object.keys(s.asked).length >= 5) ? d.think : null; }
  /** Someone still to ask, for a player who is stuck: not a name, only that there is one. */
  more(d) { const s = this.st(d.id); return Object.keys(d.ask).filter((k) => !s.asked[k] && !this.G.campaign.c(k)?.stopped).length; }

  options(c, ui) {
    const d = this.inBag; if (!d || d.last) return [];
    const G = this.G, k = KEY_OF[c.dna.id], s = this.st(d.id); if (!k || (s.asked[k] && s.wrong[k] === G.day)) return [];
    return [[`Take out the dead letter: “${d.look.to.join(' ').replace(/[,.]$/, '')}”`, () => {
      ui.say(c, s.asked[k] ? 'That letter again? Go on.' : 'What’s that you’ve got? That’s an old one.');
      G.dialogChoice([
        ...(s.asked[k] ? [] : [['Do you know anything about it?', () => this._ask(d, k, c, ui)]]),
        ...(s.wrong[k] === G.day ? [] : [['I think it’s for you', () => this._give(d, k, c, ui)]]),
        ['Put it away again', () => { ui.say(c, 'Quite right. It’s not my business. …I’d like it to be.'); ui.refresh(); }],
      ]);
    }]];
  }
  _ask(d, k, c, ui) {
    const s = this.st(d.id); s.asked[k] = this.G.day;
    if (d.who.includes(k) && !d.ask[k]) ui.say(c, 'I… no. Let me see it again. …No, go on. You’d better ask somebody else first. I’d want you to be sure.');
    else if (d.ask[k]) { ui.say(c, d.ask[k][0]); this.G.sound.ui?.('page'); ui.toast(this.more(d) ? 'You write that down.' : 'You write that down. That’s about all the plaza can tell you.'); }
    else ui.say(c, SHRUG[(c.dna.seed + d.day * 3 + d.id.length) % SHRUG.length]);
    ui.refresh();
  }
  _give(d, k, c, ui) {
    const s = this.st(d.id), G = this.G;
    if (!d.who.includes(k)) { s.wrong[k] = G.day; ui.say(c, G.courier.words(k)?.not || 'No. It isn’t me.'); ui.refresh(); return; }
    if (d.first && !s.half) { s.half = k; s.asked[k] ||= G.day; G.campaign.play({ id: `dead:${d.id}:1`, scene: d.first[k], title: c.name }, c); return; }
    if (d.first && s.half === k) { ui.say(c, 'Not without the other one. It says to share.'); ui.refresh(); return; }
    this.with = k; this._done(d, 'done'); G.campaign.play({ id: 'dead:' + d.id, scene: d.scene, title: c.name }, c);
  }
  _done(d, how) {
    const G = this.G, s = this.st(d.id), C = G.campaign; s.at = how; s.day = G.day;
    for (const k of d.who) { const c = C.c(k); if (c && !c.stopped) { G.bond(c, 5, 'scene'); G.remember(c, { kind: 'dead', item: d.id }); } }
    const f = d.flags?.(C.S); if (f && how === 'done') C._set({ id: 'dead:' + d.id }, f);
    G.courier.delivered++; G.courier.round.bump(null, 1); G.sound.ui?.('note'); G.rumble?.(0.2, 0.4, 300);
    const n = this.placed.length; G.later(2600, () => G.toast(n === 1 ? 'One dead letter, delivered. It’s in your satchel.' : n >= 10 ? 'That’s the last of them. The crate’s empty.' : `${n} dead letters delivered.`));
  }
  /** The last one is hers. */
  open(d) { this._done(d, 'done'); this.G.campaign.play({ id: 'dead:' + d.id, scene: d.scene, title: 'The bottom of the crate' }, null); const P = this.G.player; P.energy = Math.max(P.energy, P.cap(this.G.reserveNow())); }

  /** For somebody who has stopped: it's read to their door. */
  interactables(offer, score) {
    const d = this.inBag, G = this.G; if (!d || d.last) return; const s = this.st(d.id), gone = d.who.map((k) => G.campaign.c(k)); if (!gone.every((c) => c?.stopped)) return;
    if (!(Object.keys(s.asked).length || Object.keys(s.wrong).length)) return;
    const r = G.courier.restingPlace(gone[0]); offer(score(r.pos, 1.8) + 0.5, { label: 'Read the dead letter to the door', act: () => { this._done(d, 'left'); G.panel('At the door', gone[0].name, `<p>${d.read}</p><p>You say it quietly, but you say all of it. Then you put it through.</p>`, [['Go on', () => G.closeDialog()]]); } });
  }
  ending() { const n = this.placed.length; return n >= 10 ? 'The dead-letter crate was empty. Somebody used it to keep apples in.' : n >= 6 ? `${n} letters that had been waiting at the back of the Post since before anybody could remember got where they were going.` : n ? `${n === 1 ? 'One letter' : `${n} letters`} from the back of the Post finally got there.` : null; }
  carried() { const d = this.inBag; return d ? `<li><b>a dead letter</b> “${d.look.to[0].replace(/[,.]$/, '')}…”<small>who’s it for? ask people</small></li>` : ''; }
  rewind(day) { for (const k in this.S.L) if (this.S.L[k].day >= day || DEAD.find((d) => d.id === k)?.day > day) delete this.S.L[k]; if (this.S.opened > day) this.S.opened = 0; }
  save() { return this.S; }
  load(s) { this.S = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; }
  reset() { this.S = fresh(); }
}
