// Day thirty-one: the vent stack. Canon (the old game's level `stack`, and MASTER_TIMELINE 8c): Voss's boots
// are dead in his hands; an Assayer charges them at the top of the stack on Teal's island. He climbs the
// keeper's stair: Teal's pickets at the foot, the first turn, a Warden of the dais at the second, then the
// crown, the collar, and the edge. He flies from that afternoon. Every line here is quoted from that level.
// OURS: the staging (which House body stands where, the cameras, where each thing to look at is put), the
// labels on those things, and the start line cut short (the old one went on to say he could not leap).
// The last picture's two captions are given in the order the sentence runs.
const n = (t) => [null, t], k = (t) => ['Kael', t];
export const STACKDAY = {
  card: ['THE VENT STACK', 'The Assay. Day thirty-one. The island.'], place: ['Day thirty-one', 'The island'],
  intro: [
    'THE VENT STACK. FOUR YEARS AFTER THE FURNACE. THE ASSAY, DAY THIRTY-ONE.',
    'THE ONLY ONE IN THE VALLEY. THE LAMPS RUN OFF IT, AND THE PUMP, AND THE BOOTS THE ASSAYERS STAND ON.',
    'I HAD VOSS\'S BOOTS AND THEY WERE DEAD IN MY HANDS. AN ASSAYER CHARGES THEM AT THE TOP.',
    'HOUSE TEAL HOLDS THE ISLAND.',
    'THE STAIR IS FOR WHOEVER KEEPS THE STACK. BELOW, THAT IS US.'],
  start: 'THE BOOTS ARE DEAD.',
  stages: [
    { arena: 'foot', name: 'The foot of the stack', waves: ['ppp'], foe: ['House Teal', 'Pickets', 'Still standing'],
      fight: 'HOUSE TEAL\'S PICKETS. THE STAIR IS BEHIND THEM.', clear: 'THE STAIR IS OPEN. THIRTY-SIX METRES OF IT.', obj: 'Up the keeper\'s stair', where: 'Day thirty-one · The foot of the stack',
      murmur: 'A TEAL PICKET, DOWN ON THE ISLAND: "VOSS SAID THE VIOLETS WOULD BE ASLEEP. VOSS IS NOT ANSWERING."',
      spawn: [2.2, 5.0], face: [2.6, 0],
      spots: [
        { id: 'stair', at: [3.85, 0.4], label: 'The keeper\'s stair', verb: 'Climb', then: 'climb', lines: [] },
        { id: 'watcher', at: [0, 2.75], label: 'The plate', verb: 'Look', lines: [
          n('AUTHORITY VENT. SEALED BY THE COUNT. Over the plate, the Watcher: a gold sun with an open eye.'),
          k('It is the same cloth that hangs over Ashgate Square. I have knelt under it with everyone I knew.')] },
        { id: 'wheel', at: [-2.85, 1.6], label: 'The wheel', verb: 'Look', lines: [
          n('The pipe from the pump house goes in at the foot of the stack. One wheel on it. It feeds the lamps on this island, and the undercroft below, where a House can sleep out of the storms.'),
          k('One wheel. Whoever shut it would have the island by morning. On Tier Six any child could do it. Up here they would send for somebody.')] },
        { id: 'board', at: [6.1, 16.1], label: 'The Assayers\' board', verb: 'Look', lines: [
          n('The Assayers\' board, at the edge of Teal\'s camp. Twelve bars, one to a House, repainted from the air each dawn. POSITIONS ARE PROVISIONAL. DEBTS ARE NOT.'),
          k('Violet was eleventh on day three, and fourth three nights ago. It is the shift rota. They have put Houses where we have hands.')] }] },
    { arena: 'turn', name: 'The first turn', waves: ['cl'], foe: ['House Teal', 'Cadets', 'Still standing'],
      fight: 'CLEAR THE PLATFORM', clear: 'ONE TURN. THE BOOTS ARE STILL COLD.', obj: 'The second turn', where: 'Day thirty-one · The first turn, twelve metres',
      murmur: 'ACROSS THE FORD, OUR FIRE. SOMEBODY HAS BANKED IT HIGH. THEY CAN SEE THE STACK FROM THERE.',
      spawn: [0, 0.6], face: [3.0, 1.6], blocks: [[0, -6.7, 3.3]],
      spots: [
        { id: 'stair', at: [3.1, 1.7], label: 'The keeper\'s stair', verb: 'Climb', then: 'climb', lines: [] },
        { id: 'tag', at: [-1.6, 3.2], label: 'A slate tag', verb: 'Look', lines: [
          n('A slate tag wired to the rail. CHECKED, a date, two initials. K.D. The same hand has checked this stack every nine days all season.'),
          k('Somebody up here does the rounds. Somebody up here knows what a seal is.')] },
        { id: 'camp', at: [-3.0, 0.9], label: 'West, across the ford', verb: 'Look', lines: [
          n('West, across the ford, our own fire. A coal. Forty of Violet round it, and the thirty of Teal who came over on day twenty-six.'),
          k('Voss had been selling them our positions. An Assayer is paid to find for a House. He was paid by two.')] }] },
    { arena: 'turn', name: 'The second turn', waves: ['W', 'cl'], foe: ['The dais', 'A Warden', 'Still standing'],
      fight: 'A WARDEN OF THE DAIS. HE SAW WHAT I DID TO VOSS.', clear: 'NOBODY LEFT ABOVE ME. THE CROWN.', obj: 'The crown', where: 'Day thirty-one · The second turn, twenty-four metres',
      murmur: 'THE STACK HUMS UNDER MY PALM, THE SAME NOTE AS A RISER BELOW. DAY THIRTY-ONE, AND I KNOW THIS PIPE.',
      spawn: [0, 0.6], face: [3.0, 1.6], blocks: [[0, -6.7, 3.3]],
      spots: [
        { id: 'stair', at: [3.1, 1.7], label: 'The keeper\'s stair', verb: 'Climb', then: 'climb', lines: [] },
        { id: 'plate', at: [0, -2.35], label: 'A gilt plate', verb: 'Look', lines: [
          n('A gilt plate riveted to the stack. DRAWN FROM RISER NINE. The lamps, the pump, the boots: all of it comes up one pipe from under the floor.'),
          k('Nine floors under this grass somebody is turning a wheel so that an Assayer need not touch the ground.')] },
        { id: 'dais', at: [-2.2, 2.9], label: 'Across the river', verb: 'Look', lines: [
          n('From this turn the dais shows across the river: a white banner and six lamps. Under it is the Assayers\' cache. Salve, bread and oil under a white ribbon, in a valley of hungry cadets.'),
          k('A result must be earned. One winter cloak, packed for four hundred and eighty.')] }] },
    { arena: 'crown', name: 'The crown', obj: 'The crown. Stand the boots on the collar.', where: 'Day thirty-one · The crown, thirty-six metres',
      spawn: [-3.2, -2.2], face: [0, 3.0],
      spots: [
        { id: 'collar', at: [0, 3.0], label: 'The collar', verb: 'Stand the boots on it', then: 'charge', lines: [
          n('A collar on the crown of the stack, worn bright where a hundred Assayers have stood their heels. I put the dead boots on it, and my own weight on them.'),
          n('They took one long breath, the way a ward fan does when the branch comes up. Then they burned blue.'),
          k('It is our air. They have been flying on our air.')] }] },
  ],
  live: 'THE BOOTS ARE LIVE. THE EDGE.', edge: 'The edge.',
  end: [
    'THIRTY-SIX METRES. THE WHOLE VALLEY UNDER MY HEELS.',
    'THEY HAD TOLD US THE BOOTS WERE WHAT MADE AN ASSAYER.',
    'THEY ARE A BATTERY, AND A STACK,',
    'AND A MAN WHO IS NOT AFRAID OF THE HEIGHT.',
    'THE ASSAY. DAY THIRTY-ONE. I FLEW FROM THAT AFTERNOON.'],
  // a Warden of the dais (canon: a bigger man than the cadets, alone, then two more come up behind him)
  warden: { name: 'Warden', hp: 150, poise: 50, speed: 3.4, dmg: 0.95, atk: 0.85, cool: 0.95, parry: 0.2, scale: 1.06, keen: 4 },
};
