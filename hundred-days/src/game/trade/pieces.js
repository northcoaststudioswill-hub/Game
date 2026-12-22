/**
 * Post that isn't only a matter of walking: for each of these, whether to hand it over is the question.
 *
 *   day, when      the morning it is on the table        from, to, what, size, note   as any other
 *   label          the way it is begun, in a conversation with whoever it is for
 *   scene          a campaign scene; its choices set `flag` to
 *                    given   it has arrived              kept   it stays in the bag, to go back to the sender
 *   back           [label, what the sender says, trust] once it is `kept`
 *   after          who mentions it afterwards, when it has arrived    any   it waits for `when`, however late
 *   lapse          what is heard if nothing was done about it by the next day anyone was about
 */
export const PIECES = [
  {
    id: 'bundle', flag: 'p_bundle', day: 24, any: true, when: (S) => S.bridge === 'down', from: null, to: 'marrow', what: 'a bundle marked LOW WATER, HOLD', size: 2, note: 'It was under the dead letters, done up in tape: “HOLD FOR BRIDGE”. It’s Anselm’s writing. He must have re-tied it every spring. You can tell by the knots.', label: 'I’ve got some post for this side',
    scene: [
      ['marrow', 'Have you? What, today’s?', 'Not today’s.'],
      ['-', 'You put it down on the lock beam and undo the tape. There are two hundred and six of them. The one on top says “back by teatime”.', '…'],
      ['marrow', 'So that’s what he was holding up. He’d stand there at the end of your street, and hold them up one at a time, so we could see they’d come. The first year we thought he was being cruel.', 'And after that?'],
      ['marrow', 'After that we used to wave. …Some of these are to people who’ve stopped. Some of these are to people I haven’t thought of since I was nineteen.'],
      { choose: [
        ['I’ll take them round, door by door.', [['marrow', 'No. You’ve carried them far enough. I’ll do it tonight, with a lamp. I’d like to see whose windows come on.']], { p_bundle: 'given' }, { trust: { marrow: 2 } }],
        ['I’m sorry they’re late.', [['marrow', 'They are, a bit. What’s owing on them?', 'Nothing. It’s been paid.'], ['marrow', 'Who by? …By him. Every spring? The daft old — every SPRING? Give it here. Give them all here.']], { p_bundle: 'given' }, { trust: { marrow: 2 } }],
      ] },
    ],
    after: ['nettle', 'There were lamps lit all along the lane last night, and people sat out on their steps, reading. Somebody’s mother wants to know if they’ve got their scarf on. It was a Tuesday in the Year of the Plums. I said I’d ask.'],
  },
  {
    id: 'notice', flag: 'p_notice', day: 14, from: 'vesna', to: 'corra', what: 'a notice, from the Watch', size: 1, note: 'Regulation. It says the crates are to be cleared by Friday. I’ve addressed it as slowly as I could. V.H.', label: 'There’s something for you, from the Watch',
    scene: [
      ['corra', 'Is there. You’ve got a face like a shut door. What is it?'],
      { choose: [
        ['Hand it over.', [['-', 'Corra reads it with a finger under the words.', '…'], ['corra', 'That’s the third one. They spell me different every time. …“To be cleared.” So that’s what I am. I’m a thing you clear. Well. You did your job.']], { p_notice: 'given' }, { trust: { corra: -1 } }],
        ['Nothing. It can’t have been important.', [['corra', 'You said there was something. …All right. There wasn’t. You’re a terrible liar, you know that? You go all straight.']], { p_notice: 'kept' }, { trust: { corra: 1 } }],
      ] },
    ],
    back: ['That notice, for Corra. It’s come back', '“Insufficient postage”? …So there is. A ha’penny short. Oh, what a pity. It’ll have to go round the whole department again. That’s weeks. …Thank you.', 2],
    lapse: ['vesna', 'I never heard whether that notice got to Corra. I haven’t asked. I’m asking you not to tell me.'],
  },
  {
    id: 'rude', flag: 'p_rude', day: 30, from: null, to: 'casimir', what: 'a letter with nobody on the back', size: 1, note: 'It has no note. It’s been sealed by somebody who was leaning on it.', label: 'A letter. There’s no name on the back',
    scene: [
      ['casimir', 'Ah. I know what that will be. I’ve had nine. …Would you read it to me, courier? I find that I can’t, and I find I can’t not.'],
      { choose: [
        ['Read it out.', [['-', '“You have never stood in a queue in your life. I would like you to stand in ours. You needn’t say anything. Just stand there.” It isn’t signed. It’s only a bit damp.', '…'], ['casimir', 'No. No, that’s perfectly fair. Thank you for not doing a voice.']], { p_rude: 'given' }, { trust: { casimir: 2 } }],
        ['Tell him it’s a bill for coal.', [['casimir', 'Coal. …You have an honest face, courier. It must be a great handicap. Thank you. I shall pay it.']], { p_rude: 'given' }, { trust: { casimir: 1 } }],
      ] },
    ],
  },
  {
    id: 'form', flag: 'p_form', day: 36, when: (S) => S.policy === 'list', from: 'ulric', to: 'quill', what: 'a form, in triplicate', size: 1, sign: true, note: 'Notice of Ineligibility. I asked that it shouldn’t be sent. I was told it had already been posted. Nothing has been posted until you post it. I merely observe. U.V.', label: 'There’s a form for you',
    scene: [
      ['quill', 'Is it about the list? You can tell me. I’ve practised.'],
      { choose: [
        ['Hand it over.', [['quill', '“In-el-ig-ible.” Oh. So THAT’s how you spell it. I’d been putting one L. …There’s a box for “any other remarks”. It’s very small. I’ll have to think what to put.']], { p_form: 'given' }],
        ['It’s been sent to the wrong person.', [['quill', 'It’s got my name on. …You’re doing the voice. You never do the voice. …All right. I didn’t see it. I’m going to go and count something.']], { p_form: 'kept' }, { trust: { quill: 1 } }],
      ] },
    ],
    back: ['Your form’s come back', '“Addressee unknown.” How can they be un— I see. Unknown. Then I’m obliged to begin the enquiry again from the beginning. It should take me, I think, about a hundred days.', 2],
    lapse: ['ulric', 'I’ve had no acknowledgement of that form. I’m not chasing it. I am standing quite still.'],
  },
  {
    id: 'seeds', flag: 'p_seeds', day: 40, when: (S) => !S.missed.grating && S.line !== 'lost', from: null, to: 'penwick', what: 'a seed catalogue, for Mrs E. Penwick', size: 1, note: 'From a nursery out on the hill road that shut two winters ago. Nobody can have told the catalogue.', label: 'There’s a catalogue. It’s for Elspeth',
    scene: [
      ['penwick', 'Oh. Oh, that comes every spring. She does the beds on paper, and I dig them in the wrong place.'],
      { choose: [
        ['I can take it away again.', [['penwick', 'No. No, I think I’d like to see the sweet peas. …She’s always put a cross by the blue. Is that very silly? There. There’s a cross.']], { p_seeds: 'given' }, { trust: { penwick: 2 } }],
        ['Hand it over, and say nothing.', [['penwick', 'Thank you for not saying anything. Everybody says something. …She always ordered twice as many as there was wall.']], { p_seeds: 'given' }, { trust: { penwick: 2 } }],
      ] },
    ],
  },
  {
    id: 'thursday', flag: 'p_thursday', day: 56, when: (S, C) => !C.c('bastien').stopped && !C.c('vesna').stopped, from: 'bastien', to: 'vesna', what: 'a letter marked NOT TILL THURSDAY', size: 1, note: 'DON’T give it to Vesna till Thursday!! I’ll have gone by then. I’m going up the hill road at six tonight. Don’t tell anybody. I’ve taken a pencil.', label: 'A letter. It says “not till Thursday”',
    scene: [
      ['vesna', 'It’s Tuesday. …That’s Bastien’s writing. Why have I got a letter from Bastien? Bastien tells me things by shouting them.'],
      { choose: [
        ['I think you should open it now.', [['vesna', '“By the time you read this.” …What time did they say? Six? That’s good. That’s plenty of time. I’ll want my other boots, and I’ll want a flask, and I’ll want to have just been passing.', '…'], ['vesna', 'I shan’t say who told me. I’ll say I’d a feeling. They think I’m made of feelings, that one. They’ve told people.']], { p_thursday: 'given' }, { trust: { vesna: 2, bastien: 1 } }],
        ['It’ll keep till Thursday.', [['vesna', 'Then I’ll wait till Thursday. …You’d tell me, wouldn’t you, if I shouldn’t? You’ve gone quiet. I’ve known you nine years and you’ve never once gone quiet on a doorstep.']], { p_thursday: 'held' }],
      ] },
    ],
    // or have it out with the one who sent it
    sender: ['About that letter for Vesna', [
      ['bastien', 'You haven’t given it already?! …You’ve got a face on. Don’t tell me it’s dangerous. I know it’s dangerous. That’s why I sharpened it both ends.'],
      { choose: [
        ['Tell them yourself. To their face.', [['bastien', 'I can’t. I’d see their face. That’s what the letter’s FOR. If I had to say it to Vesna I’d never — oh.', '…'], ['bastien', '…Oh, that’s really sneaky. That’s what you’re doing. Give it here. I’ll go and say it, and then I’ll probably go home and have my tea. I hate you. Thank you.']], { p_thursday: 'talked' }, { trust: { bastien: 3, vesna: 2 } }],
        ['I’ll take it on Thursday, then.', [['bastien', 'Good. Thanks. …You could try and look a bit more pleased for me.']], { p_thursday: 'held' }],
      ] },
    ]],
    lapse: ['vesna', 'I found Bastien at the last lamp on Tuesday night, sat on a kerb, with a pencil. They said they’d just stopped to do up their boot. It took them two hours. I did mine up as well.'],
  },
  {
    id: 'after', flag: 'p_after', day: 80, when: (S, C) => S.lost && AFTER[S.lost] && !C.c(AFTER[S.lost][0]).stopped, from: (S) => S.lost, to: (S) => AFTER[S.lost][0], what: 'a letter from somebody who has stopped', size: 1, note: 'It was at the bottom of the sack this morning. By the date, it had been there since the evening before.', label: 'This must have got left in the sack',
    scene: [(S) => AFTER[S.lost].slice(1), { choose: [['I’m sorry it’s late.', [(S) => LATE[S.lost]], { p_after: 'given' }]] }],
  },
];

const AFTER = {
  dmitri: ['kesh', ['kesh', 'That’s Dmitri’s writing. …Read it out. I want to hear it in somebody’s voice.', 'Read it'], ['-', '“Your move. I’ve hidden the king, so you can’t.”', '…']],
  perrin: ['tamsin', ['tamsin', 'It’s from Perrin. They never write anything down. They always said paper’s for customers.', 'Open it'], ['-', '“Friend. About that job. You’re hired. You always were. I was only haggling.”', '…']],
  lunet: ['rosamund', ['rosamund', 'That’s from next door. That’s… when was this?', 'The night before.'], ['-', '“You’ll be on the long round tonight. I’ll listen out for the second boot.”', '…']],
  bastien: ['tamsin', ['tamsin', 'They’ve drawn a map on the back. They’ve drawn a map of our STREET.', 'Turn it over'], ['-', '“Race you to Thursday.”', '…']],
};
const LATE = {
  dmitri: ['kesh', 'It isn’t late. It’s exactly on time. It’s my move, and I’m thinking. …I’ve looked for that king for a week, you know. I expect it’s in a left pocket somewhere.'],
  perrin: ['tamsin', 'It’s all right. I’d started anyway.'],
  lunet: ['rosamund', 'I got in at six. I took them off outside, so as not to… I took them off outside, courier. They’ll have still been listening.'],
  bastien: ['tamsin', 'It’s been Thursday. I got there. …I didn’t want to win that one.'],
};
