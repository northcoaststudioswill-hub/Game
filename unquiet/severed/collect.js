// UNQUIET: things to find in Halcyon and keep at camp.
// Signal tapes are recordings from before and during the Hush; they play on the deck by the radio.
// Lost things are what the Stilled were carrying when they went quiet; they sit on the shelf by the fire.

// d: the district a tape turns up in (5: the gate, found when it breaks)
export const TAPES = [
  { id: 't1', d: 1, n: 'Market day', when: 'ten years ago', lines: [
    ['VENDOR', "Plums! Plums from the river farms, three for a joke! I mean it, make me laugh and they're yours."],
    ['A GIRL', "What do you call a Cantor with no bell? ...Quiet. Wait, no..."],
    ['VENDOR', "Terrible. Wonderful. Take four."],
    ['', '(laughter, a bell somewhere far off, the tape runs on into traffic and gulls)']] },
  { id: 't2', d: 2, n: 'First broadcast', when: 'the night of the Hush', lines: [
    ['CANTOR', 'Citizens of Halcyon. You are tired. You have been loud for so long.'],
    ['CANTOR', 'Tonight the bells will ring once, and after that you will not need to be afraid of anything again.'],
    ['', '(one bell. then nothing. the tape keeps rolling for four minutes of a whole city breathing in time)']] },
  { id: 't3', d: 3, n: 'First lamp, roof of the signal tower', when: 'nine years ago', lines: [
    ['CALDER', "Higher. Hold it higher. If we're going to be the only light left, they're going to see it."],
    ['A LAMPBEARER', 'Nobody can see us up here.'],
    ['CALDER', "Everybody can see us up here. That's the point. Higher."],
    ['', '(wind, the hiss of a wick catching, and far below, one shutter opening, then another)']] },
  { id: 't4', d: 4, n: 'A kid, humming', when: 'last spring', lines: [
    ['', '(a child humming the city note, perfectly, for a long time)'],
    ['', '(then one note, wrong on purpose. then a giggle.)'],
    ['A VOICE', '(close, gentle) Again. Do it again. Louder.'],
    ['', '(the tape cuts. on the label, in Calder\'s handwriting: KEEP THIS ONE.)']] },
  { id: 't5', d: 5, n: "Orsolo's choir", when: 'twenty years ago', lines: [
    ['ORSOLO', "Altos, you're rushing. Tenors, you're hiding. Sopranos, wonderful, you're all sharp. Again from the top."],
    ['ORSOLO', "No, no, stop. Listen. Can you hear it? When all forty of you hold the same note, the room stops. Everything stops."],
    ['ORSOLO', "That's the most beautiful sound in the world. I'd give anything to hear it forever."],
    ['', '(forty voices on one note, swelling. the tape is labelled in a careful hand: Halcyon Youth Choir, final concert.)']] },
  { id: 't6', d: 0, n: 'Calder, recording over the fire', when: 'a few weeks ago', lines: [
    ['CALDER', "If you're hearing this, Ode found every tape, which means Ode's been everywhere I sent them. Good."],
    ['CALDER', "I was a Cantor's apprentice, once. Before. I tuned bells. I helped hang the one that rang the night of the Hush."],
    ['CALDER', "I've spent nine years trying to ring it back. Every lamp we light on that tower is me paying that off."],
    ['CALDER', "Don't tell Pell. Tell Ode, if they ask. They'll ask."]] }
];

// what the Stilled were carrying. Each one turns up at most once.
export const LOST = [
  { id: 'x1', n: 'A lamplighter\'s badge', s: 'brass, worn smooth', t: 'Halcyon paid people to light its lamps, once. This one kept the badge for nine years of dark.' },
  { id: 'x2', n: 'A ferry ticket', s: 'Halcyon to the river farms, one way', t: 'Dated the morning after the Hush. The ferry never ran.' },
  { id: 'x3', n: "A child's mitten", s: 'blue, one thumb', t: "Its other half is still in Halcyon somewhere, on somebody very still." },
  { id: 'x4', n: 'A wedding ring', s: 'engraved: SAY IT LOUD', t: 'The Stilled who carried it was still holding it out to someone.' },
  { id: 'x5', n: 'Spectacles', s: 'one lens cracked like glaze', t: 'They read a lot. The fold in the arms says they fell asleep reading every night.' },
  { id: 'x6', n: 'A key', s: 'tagged: STALL 9', t: "Stall nine in the Quiet Market is still locked. Nobody's opened it in nine years." },
  { id: 'x7', n: 'A pressed flower', s: 'from the river farms', t: "The river farms are salt now. This is the last one Calder's seen." },
  { id: 'x8', n: 'A wick-hook', s: 'snapped, taped together', t: "Calder snapped it on the tower the night of the Hush and threw the end at a bell. Somebody inside picked it up, and kept it nine years." }
];
