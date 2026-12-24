// Half Up Front: cold opens. One short scene before each job, played by the puppets, always skippable.
// A line is [who, text, options]. No text means a silent look, which is the only thing Gary does here:
// his one sentence an episode is on the invoice.
//   to: who they say it to   e: 'wide' or 'mad' eyes   w: 1 wide shot   ha: 1 the audience laughs   t: seconds for a look
'use strict';
const SCENES = {
  bounce: [
    ['zeke', "So it's a bounce house.", { to: 'brick' }],
    ['brick', "Bro. It's the front of a bounce house.", { to: 'zeke' }],
    ['june', "Where's the back?", { to: 'brick' }],
    ['brick', "Bro, that's the other half.", { to: 'june', ha: 1 }],
    ['gary', '', { t: 1.5 }],
    ['vern', "Air's free. The customers are your problem.", { to: 'brick', w: 1 }],
    ['june', "I'm starting a file.", { to: 'brick', ha: 1 }]
  ],
  tubs: [
    ['june', "Brick. There's a man in the pool.", { to: 'brick' }],
    ['brick', "Bro, that's the lifeguard. He's been here since Day 1.", { to: 'june' }],
    ['zeke', "There's no water.", { to: 'brick', e: 'wide' }],
    ['brick', "Bro, then he's doing great.", { to: 'zeke', ha: 1 }],
    ['june', 'Has anybody TOLD him?', { to: 'brick', e: 'wide' }],
    ['gary', '', { t: 1.7 }],
    ['brick', 'Bro, nobody look at him. Sell the tubs.', { to: 'june', w: 1, ha: 1 }]
  ],
  zoo: [
    ['brick', 'Bro. Introducing the animals. Dog.', { to: 'zeke', w: 1 }],
    ['beef', 'Woof. (I would like a lawyer.)', { ha: 1 }],
    ['zeke', 'And the friends?', { to: 'brick' }],
    ['brick', "Bro, a guy's bringing goats.", { to: 'zeke' }],
    ['june', 'What do goats eat?', { to: 'brick' }],
    ['brick', 'Bro, hay.', { to: 'june' }],
    ['beef', 'Woof. (Walls.)', {}],
    ['june', 'What did he say?', { to: 'zeke' }],
    ['zeke', "He says he's excited.", { to: 'june', ha: 1 }]
  ],
  sushi: [
    ['vern', 'You took Kevin.', { to: 'brick', e: 'mad' }],
    ['brick', "Bro, I BORROWED Kevin. He's decor.", { to: 'vern' }],
    ['vern', "He's on a plate.", { to: 'brick' }],
    ['brick', "Bro, he's featured.", { to: 'vern', ha: 1 }],
    ['zeke', 'Is this about 2017?', { to: 'vern' }],
    ['vern', "Don't.", { to: 'zeke', e: 'mad' }],
    ['gary', '', { t: 1.5 }],
    ['june', 'Everybody put the hot dog down.', { to: 'brick', w: 1, ha: 1 }]
  ],
  casino: [
    ['brick', "Bro, the Lucky Dome's got a problem. Some asshole opened a casino next door.", { to: 'zeke' }],
    ['zeke', 'You own the Lucky Dome.', { to: 'brick' }],
    ['brick', "Bro, I know. I'm pissed.", { to: 'zeke' }],
    ['june', 'You own THIS one.', { to: 'brick' }],
    ['brick', "Bro, and HE'S pissed.", { to: 'june', ha: 1 }],
    ['cache', "bzzt. I bet on you. Not you. Other you.", { to: 'brick' }],
    ['brick', "Bro... my phone. It's HER. Nobody breathe.", { to: 'june', e: 'wide', w: 1 }],
    ['june', 'She can hear you.', { to: 'brick', ha: 1 }]
  ],
  chapel: [
    ['brick', 'Bro. Weddings. Two hundred a head.', { to: 'june', w: 1 }],
    ['june', "Cute. We don't have a date.", { to: 'zeke' }],
    ['zeke', "It's Monday.", { to: 'june' }],
    ['june', "It's always Monday.", { to: 'zeke' }],
    ['zeke', 'With tests.', { to: 'june', ha: 1 }],
    ['trish', "I have a binder. I've had it since he was six.", { to: 'june' }],
    ['june', 'I have a binder.', { to: 'trish', e: 'mad' }],
    ['trish', '', { t: 1.3, e: 'mad', to: 'june' }],
    ['brick', 'Bro. Run.', { to: 'zeke', e: 'wide', ha: 1 }]
  ],
  everything: [
    ['brick', 'Bro. This is all of it.', { to: 'zeke', w: 1 }],
    ['zeke', 'All of what?', { to: 'brick' }],
    ['brick', "Bro. All of 'em. Every one that fell down.", { to: 'zeke' }],
    ['june', 'Brick... is that the bounce house?', { to: 'brick' }],
    ['brick', "Bro, that's half of it.", { to: 'june' }],
    ['gary', '', { t: 1.9 }],
    ['glenn', "I'm told this structure is temporary.", { to: 'brick' }],
    ['brick', 'Bro. Not this one.', { to: 'glenn', t: 1.4 }]
  ],
  // season two and on: the night's problem gets the scene
  rain: [
    ['glenn', 'It is not raining.', { to: 'june', w: 1 }],
    ['june', "I'm wet.", { to: 'glenn', e: 'mad' }],
    ['glenn', 'Temporarily.', { to: 'june', ha: 1 }],
    ['zeke', 'I patched the Dome. I put a sticker on it.', { to: 'june' }],
    ['june', 'What does the sticker do?', { to: 'zeke' }],
    ['zeke', 'Morale.', { to: 'june', ha: 1 }],
    ['brick', 'Bro, sell umbrellas.', { to: 'zeke', w: 1 }]
  ],
  goats: [
    ['june', 'How many goats did we have?', { to: 'brick' }],
    ['brick', 'Bro, four.', { to: 'june' }],
    ['june', 'How many are there NOW?', { to: 'brick', e: 'wide' }],
    ['beef', 'Woof. (I stopped counting.)', { ha: 1 }],
    ['brick', "Bro, that's called growth.", { to: 'june', w: 1, ha: 1 }]
  ],
  spawns: [
    ['zeke', 'So I pushed a patch.', { to: 'june' }],
    ['june', 'To WHAT?', { to: 'zeke', e: 'mad' }],
    ['zeke', "I don't want to say.", { to: 'june' }],
    ['cache', 'bzzt. Oops in advance.', { to: 'june', ha: 1 }],
    ['june', 'Why do they have hats?', { to: 'zeke', e: 'wide' }],
    ['zeke', "That's the feature.", { to: 'june', w: 1, ha: 1 }]
  ],
  rush: [
    ['volt', "You're all over Channel Six.", { to: 'brick', w: 1 }],
    ['brick', 'Bro, good or bad?', { to: 'volt' }],
    ['volt', 'There were flames.', { to: 'brick' }],
    ['brick', 'Bro, so good.', { to: 'volt', ha: 1 }],
    ['june', "There's a line around the Dome.", { to: 'brick', e: 'wide' }],
    ['brick', 'Bro. Fix your faces.', { to: 'june', w: 1, ha: 1 }]
  ],
  half: [
    ['brick', 'Bro, the guy came through. Half.', { to: 'june' }],
    ['june', 'You paid him half.', { to: 'brick' }],
    ['brick', 'Bro, so he brought half of the half.', { to: 'june', ha: 1 }],
    ['zeke', "That's... actually fair.", { to: 'june' }],
    ['june', "Don't.", { to: 'zeke', e: 'mad', ha: 1 }],
    ['gary', '', { t: 1.5 }]
  ]
};
const CAST = { brick: ['Brick', '#22b0b8'], vern: ['Vern', '#93a4b6'], glenn: ['Mayor Glenn', '#b8a8e8'], beef: ['Beef', '#e8d8b8'] };
