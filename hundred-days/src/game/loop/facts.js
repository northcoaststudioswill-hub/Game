/**
 * What can be learned for ever, and how it is learned: from a scene that was played to its end (`beats`), or from
 * something becoming true (`flag`). `line` goes in the journal, in her own words. `use` says what it is good for, and is
 * shown once she has woken again.
 *
 * Others may be added from anywhere with G.loop.learn(id, line).
 */
export const FACTS = {
  needle: { beats: ['parcel'], line: 'The needle drops at eighteen minutes past seven, on the first day. It stops at a hundred.' },
  king: { beats: ['king2'], line: 'Dmitri’s king is in Kesh’s left pocket. It’s always the left pocket.' },
  corra: { flag: (S) => S.corra !== undefined, line: 'Corra Brindle runs down every day, about noon. On the fourteenth it’s earlier: that’s the frost.', use: 'Tell Corra, before the fourteenth.' },
  bridge: { beats: ['order'], line: 'The key to the west bridge is on the third hook in the Watch House. It’s clean. Nobody ever asks for it.', use: 'Ask Vesna for it on the first day.' },
  short: { beats: ['tally'], line: 'Over the canal, if you’re short, you say so. “I’m short.” That’s all it takes, and it’s the hardest thing they know.', use: 'Say it to Nettle first, and you’re not a stranger.' },
  cellar: { beats: ['elspeth'], line: 'There’s a pipe into the cellar at Copperleaf, painted to look old. Elspeth Penwick is at the end of it. Eighteen parts in the hundred.', use: 'Auberon Penwick can be asked at once.' },
  clutch: { beats: ['letter'], line: 'The winding shaft isn’t joined on. The clutch that joins it is in the parcel, on Kesh’s knee.', use: 'Kesh needn’t wait till the fiftieth to open it.' },
  boy: { beats: ['confession'], line: 'Brann took the clutch out, when he was fourteen. He was told to. He has been waiting forty-one years for somebody to ask.' },
  names: { beats: ['saying', 'sent'], line: 'The nineteen at the stools were all from the Low Water. Casimir knows every name. I start with the baker.' },
  still: { when: (G) => G.still?.entered > 0 || G.campaign.S.pulled, line: 'You can go into the Stillness, if you’re quick. It goes back when the Heartwell is wound.' },
  wound: { when: (G) => G.quest.stage >= 4, line: 'With enough hands on it, the hand-winder drives the grey back. I saw it go.' },
};
/** What each choice comes to, on the page of lives. [day, what it was, { value: how it went }]. Values not seen yet are hinted at. */
export const TURNS = {
  tamsin: [6, 'Tamsin Whitlock', { hired: 'Tamsin had the north side', no: 'Tamsin was told to enjoy themselves' }],
  seat: [6, 'The Post’s chair', { taken: 'took the chair with the wobble', refused: 'left the chair empty' }],
  corra: [14, 'Corra, in the frost', { you: 'got to Corra first', cart: 'the cart got to Corra first' }],
  sallow: [14, 'An envelope with nothing in it', { made: 'the Sallows started talking', cold: 'the wall stayed a wall' }],
  bridge: [14, 'The west bridge', { down: 'the bridge came down' }],
  side: [30, 'Whose side', { watch: 'stood with the List', share: 'stood with the same for everyone', mend: 'stood with whoever needs it' }],
  policy: [30, 'The council', { list: 'the List was carried', shares: 'shares were carried', need: 'Fen was given the tap' }],
  line: [30, 'The cellar at Copperleaf', { kept: 'said nothing about the cellar', told: 'told them about the cellar', given: 'Penwick opened the cellar', lost: 'never found where it went' }],
  low: [40, 'Sixty-one people', { book: 'the Low Water was written in', apart: 'the Low Water was left out', asking: 'Ulric said “I’m short”' }],
  names: [40, 'Nineteen names', { said: 'Casimir said the names', sent: 'the names went by letter' }],
  truth: [50, 'Lantern Night', { brann: 'Brann told them himself', told: 'you told them about the shaft', hushed: 'nobody was told' }],
  kesh: [70, 'Kesh’s letter', { rest: 'Kesh was let go', talk: 'Kesh called the last winding', wound: 'Kesh was kept wound', unsent: 'the letter was never sent' }],
  night: [80, 'The night at the stools', { held: 'the stools held', broken: 'there was a crush at the stools' }],
  heir: [96, 'The satchel', { tamsin: 'Tamsin has the satchel', both: 'you did the round together', none: 'Tamsin spent it with everybody' }],
};
/** How a life ended, in a few words, by the ending's id. Unknown ones use the ending's own title. */
export const ENDED = { still: 'walked into the Stillness', grey: 'was held by the grey', duel: 'lost a fight that couldn’t be lost', broken: 'ran down, and wasn’t found' };
export const SIDES = { watch: ['The List', '#8c96a8'], share: ['The same for everyone', '#c99a4b'], mend: ['Whoever needs it', '#7fa58a'], none: ['The Post', '#b98a7a'] };
