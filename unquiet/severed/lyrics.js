// UNQUIET: letters. Ode has woken in Halcyon more times than they remember, and every time, they wrote it down.
// The letters are torn, hidden where the next Ode would find them, two to a district. Some are from other lampbearers.
// (The file keeps its old name so nothing else has to change.)

export const SONGS_L = {};

// each letter: who it's from, a short heading, and its lines. d: the district it turns up in
export const PAGES = [
  { id: 'l1', d: 1, from: 'Ode', n: 'To whoever wakes up next', lines: [
    "If you're reading this, it's you again. It's me again. Hi.",
    "You won't remember the last time. That's the hum: it wipes you a little every night.",
    "Don't look the Stilled in the eye. They were people. It makes it harder.",
    'Keep the torch lit. It\'s the one thing in here they can\'t make quiet.'] },
  { id: 'l2', d: 1, from: 'a lampbearer', n: 'Nailed under stall nine', lines: [
    "We lit the market for the last time the night before the Hush. Forty lamps on poles, all the way to the fountain.",
    "The Cantors said the light kept people awake. That was the point.",
    "If you carry a torch through here, carry it high. Someone behind a shutter might still be watching for it.",
    '— one of the first lampbearers'] },
  { id: 'l3', d: 2, from: 'Ode', n: 'On the Stair, written fast', lines: [
    "The pools drink everything. I dropped my lamp in one once and it went dark without a sound.",
    "Don't stand. Never stand. Dash.",
    "I think I've made it to the top of the Stair four times. I think I'm getting faster.",
    "I can hear my heartbeat. So I'm not alone."] },
  { id: 'l4', d: 2, from: 'Calder', n: 'A page from an apprentice\'s book', lines: [
    "Tuning log, tower bell three. Struck true at dusk. The Cantor was pleased.",
    'He says when all seven bells ring at once the city will finally rest.',
    "I asked what rest sounds like. He said: nothing. That's what makes it beautiful.",
    "(the rest of the page is crossed out so hard it tore)"] },
  { id: 'l5', d: 3, from: 'Ode', n: 'About the creature', lines: [
    "Something lives out past the camp, in the salt. Small. Antlers like frost.",
    "It followed me to the arch and wouldn't go further. It knows what's in here.",
    "Calder calls it Kesh. Says it chose me. I don't know what that means yet.",
    "If you see it, be kind. It's braver than it looks."] },
  { id: 'l6', d: 3, from: 'a lampbearer', n: 'Scratched on a bell', lines: [
    "The Bellwardens were ringers once. They chose it. They thought they were keeping everyone safe.",
    'Their hands are glazed to the rope now. They can\'t let go if they wanted to.',
    'Break the rope, not the ringer, if you can.',
    "You can't. I know. Try anyway."] },
  { id: 'l7', d: 4, from: 'Ode', n: 'The night the dragon came', lines: [
    "I don't remember most of the first time. I remember Hollis's voice inside my head, and my hands going white.",
    'Then fire, teal fire, and wings over the Listening Halls, and something huge taking me in its claws.',
    'It carried me over the wall and put me down by Calder\'s fire and was gone.',
    "Calder says its name is Vesper. Calder says it only comes when you're loud enough."] },
  { id: 'l8', d: 4, from: 'Ode', n: 'The last one, so far', lines: [
    "The walls have ears and the ears have names, and the names were people once.",
    "I'm going to say every one of them out loud on the way to the gate.",
    "If I don't make it: leave a little room by the fire. I'll come back. I always do.",
    "East of the gate, the salt goes on forever. That's where we're going."] }
];

// lines the Static painted on the walls, by district (5: the gate)
export const TAGS = [null,
  ['STAY LOUD', 'KEEP IT LIT', 'HUM IT WRONG', 'NOT ALONE'],
  ['DASH THE POOLS', 'CARRY IT HIGH', 'THE WORD IS HUSH', 'BREAK NOT GLAZE'],
  ['LET IT RING ON THEM', 'EVERY FACE HAS A NAME', 'CUT THE ROPE', 'WRONG NOTE'],
  ['THE EARS HAVE NAMES', 'SAY THEM OUT LOUD', 'VESPER SAW', 'LIGHT GETS IN'],
  ['YOU CANT KEEP ME', 'THE QUIET ENDS HERE']
];
