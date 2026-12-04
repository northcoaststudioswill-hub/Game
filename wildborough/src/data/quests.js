// Resident requests: short personal storylines built from the game's verbs.
// Step goals:
//   { type: 'bring', items: { id: n } }            – talk to the quest giver with the items (consumed)
//   { type: 'give', npc, items: { id: n } }        – hand items to another resident
//   { type: 'fish', fish }                          – catch that fish
//   { type: 'observe', species, beh? }              – record a field note
//   { type: 'visit', at: [x, z], r, hours?, weather?, find? } – be there (optionally at those hours / in rain|fog);
//                                                     `find` gives an item on arrival
// `at` on any step is its waypoint. `unlock` names a world change made by the quest engine.
export const QUESTS = {
  rosalind_ray: {
    npc: 'rosalind', title: 'The one that got away', hearts: 2, needs: { equipment: 'rod' },
    intro: ['Forty years I\'ve fished these waters and a Lantern Ray has never once taken my hook.', 'They come in after dark. Catch one for me? I just want to see it up close.'],
    steps: [
      { text: 'Catch a Lantern Ray (cast after dark)', goal: { type: 'fish', fish: 'ray' }, at: [30, 128] },
      { text: 'Show the Lantern Ray to Rosalind at the pier', goal: { type: 'bring', items: { ray: 1 } }, at: [30, 112] },
    ],
    outro: ['Look at those fins… like a lamp somebody forgot to blow out.', 'Here – my good reel and a tin of bait. You\'ve earned them.'],
    reward: { funds: 140, items: { bait: 6 }, hearts: 2 },
  },
  agnes_markers: {
    npc: 'agnes', title: 'The old survey markers', hearts: 2,
    intro: ['When I surveyed this valley I set three brass markers. Nobody has checked them in thirty years.', 'One on the meadow rise, one by the forest edge, one up on the cliff road. Would you look in on them?'],
    steps: [
      { text: 'Check the meadow survey marker', goal: { type: 'visit', at: [-104, 64], r: 4 }, at: [-104, 64] },
      { text: 'Check the forest-edge survey marker', goal: { type: 'visit', at: [104, -24], r: 4 }, at: [104, -24] },
      { text: 'Check the cliff-road survey marker', goal: { type: 'visit', at: [-38, -112], r: 4 }, at: [-38, -112] },
      { text: 'Report back to Agnes in the park', goal: { type: 'talk' }, at: [-20, 52] },
    ],
    outro: ['All three still standing! And the cliff one has shifted a hand\'s width north. The valley breathes.', 'Take my old surveying fee. I never did spend it.'],
    reward: { funds: 180, hearts: 2, unlock: 'markers' },
  },
  juno_rain: {
    npc: 'juno', title: 'A garden for rainy days', hearts: 2,
    intro: ['The park beds are tired. Mossbacks carry glowmoss spores in their shells, and they only shake them loose in the rain.', 'Watch one drinking the rain, then bring me two glowmoss? I\'ll do the rest.'],
    steps: [
      { text: 'In rain, record a Mossback drinking the rain (meadow)', goal: { type: 'observe', species: 'mossback', beh: 'drinking the rain' }, at: [-120, 50] },
      { text: 'Bring Juno 2 Glowmoss', goal: { type: 'bring', items: { glowmoss: 2 } }, at: [-20, 52] },
    ],
    outro: ['Into the soil you go… there. Give it a night.', 'By tomorrow this park will glow. Thank you – truly.'],
    reward: { funds: 90, items: { berries: 4 }, hearts: 2, unlock: 'glowbeds' },
  },
  pim_parcel: {
    npc: 'pim', title: 'The lost parcel', hearts: 1,
    intro: ['Embarrassing confession: a parcel bounced off my van on the forest road last week.', 'It\'s addressed to Marlo at the inn. If you find it, could you take it to him? Quietly?'],
    steps: [
      { text: 'Search the forest road for the lost parcel', goal: { type: 'visit', at: [134, -54], r: 4, find: 'lost_parcel' }, at: [134, -54] },
      { text: 'Give the parcel to Marlo at the Driftwood Inn', goal: { type: 'give', npc: 'marlo', items: { lost_parcel: 1 } }, at: [16, 38] },
      { text: 'Tell Pim the parcel arrived', goal: { type: 'talk' }, at: [-48, -6] },
    ],
    outro: ['You found it! And Marlo didn\'t even notice it was late? You\'re a lifesaver.', 'Take a cut of my tips. And if you ever want courier work, you know where the depot is.'],
    reward: { funds: 120, hearts: 2 },
  },
  kit_kite: {
    npc: 'kit', title: 'Kit\'s sky lantern', hearts: 2,
    intro: ['I\'m building a kite that holds a little glow-lamp. A sky lantern! It just needs parts.', 'Two Brass Fittings and one Ancient Alloy for the frame. Then meet me on the cliffs at sunset to fly it.'],
    steps: [
      { text: 'Bring Kit 2 Brass Fittings and 1 Ancient Alloy', goal: { type: 'bring', items: { brass: 2, alloy: 1 } }, at: [44, 22] },
      { text: 'Meet Kit on the north cliffs at sunset (17:30–20:00)', goal: { type: 'visit', at: [-46, -132], r: 9, hours: [17.5, 20] }, at: [-46, -132] },
    ],
    outro: ['Up she goes – look at it! You can probably see it from Brightwater.', 'It\'s staying up there. Every evening. Our own lighthouse in the sky.'],
    reward: { funds: 100, hearts: 3, unlock: 'kite' },
  },
  bettina_buns: {
    npc: 'bettina', title: 'Lantern Night buns', hearts: 1,
    intro: ['Lantern Night needs my honey-glow buns, and I\'m out of the good stuff.', 'Bring me a Clover Honey and three Glowberries and I\'ll bake extra – some for you, too.'],
    steps: [
      { text: 'Bring Bettina 1 Clover Honey and 3 Glowberries', goal: { type: 'bring', items: { honey: 1, berries: 3 } }, at: [-12, 36] },
    ],
    outro: ['Oh, these berries are perfect. The whole bakery smells of summer.', 'Take a few buns. They restore a heart – baker\'s promise.'],
    reward: { funds: 40, items: { pastry: 4 }, hearts: 2 },
  },
};
