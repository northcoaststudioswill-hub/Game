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
    "East of the gate, the salt goes on forever. That's where we're going."] },
  { id: 'l9', d: 6, from: 'Ode', n: 'Scratched into a kiln door', lines: [
    "This is where it comes from. Clay from the river farms, ground fine, boiled down. They pour it on people.",
    "The workers here don't look up. They were the first ones. Nobody had to make them; Hollis just asked.",
    "The vats drink sound like the pools do. I lost a whole Flare in one.",
    "I'm past the gate. I could have gone home. I didn't."] },
  { id: 'l10', d: 6, from: 'a kiln worker', n: 'Folded inside a mould', lines: [
    "If anyone ever reads this: we knew. Every batch, we knew what it was for.",
    "We kept the fires hot because the alternative was being the clay.",
    "If you're breaking things in here, break the big kiln first. It's the oldest. It's the one that started it.",
    "I'm sorry. I'm sorry. I'm sorry."] },
  { id: 'l11', d: 7, from: 'Ode', n: 'Under a stone with no name on it', lines: [
    "They're called the Honoured. The first ones to go quiet, before the Hush. They went willingly.",
    "The city keeps their stones lit so everyone remembers what a good citizen looks like.",
    "A good citizen lies down.",
    "When the stones wake up, don't stay near them. They don't want to hurt you. They just don't want you to be loud."] },
  { id: 'l12', d: 7, from: 'Calder', n: 'Left on a candle stub', lines: [
    "My mother's stone is in here. Row four. I came to light it, the year before the Hush. She asked me to.",
    "She said the hum made the noise in her head stop. She said it was the first time she'd slept in years.",
    "I don't know how to be angry at that. I'm angry anyway.",
    "If you pass row four, Ode, don't stop. She'd get up."] },
  { id: 'l13', d: 8, from: 'Ode', n: 'Under the broken seat', lines: [
    "Seven seats. Orsolo's is in pieces. Nobody swept it up. I think they want me to see it.",
    "The others are still warm. They were sitting here while I fought my way up.",
    "Calder said every Cantor was somebody who came to tear them down.",
    "I keep looking at the empty one."] },
  { id: 'l14', d: 8, from: 'a lampbearer', n: 'Pinned to the council table', lines: [
    "To the next one who makes it this far: there were seven of us, once. Lampbearers. We came up the Spire together.",
    "One of us got to the top first. We never found out what was said up there.",
    "There are seven Cantors now. There used to be none.",
    "Don't sit down. Whatever it says, don't sit down."] }
,
  // from the songs: what the lamp songs, Porcelain, Everybody Hums and Salt Reach remember, found where they would have been written
  { id: 'l0', d: 0, from: 'Ode', n: 'Under the corner of the bedroll', lines: [
    "I bolt the doors. I shade the windows. Then I remember there are no doors out here, and no windows, and I laugh, and Kesh looks at me.",
    "I still hear the humming when I sleep. Seven little rules. I can say every one of them without thinking. That's the problem.",
    "If you wake up and your hands are white: don't panic. Look for the tower. If the fire's lit, so are you.",
    "Keep my lamp lit. That's all. That's the whole letter."] },
  { id: 'l15', d: 1, from: 'the Office of the Seven', n: 'A little white envelope', lines: [
    "CERTIFICATE OF CONTENTMENT. Congratulations on your improvement. We have noticed a significant lack of movement.",
    "Please display this above your bed, so that you may see it on waking and before sleep.",
    "Nothing is wrong with you.",
    "(on the back, in pencil: my mother used to sing a different song.)"] },
  { id: 'l16', d: 2, from: 'Ode', n: 'Written on the back of a hand, then copied out', lines: [
    "Woke up and looked down. Are my hands white? Wait. Was it last night?",
    "Is the flame gone yet? Is there something I forget? There's always something I forget.",
    "Heard a voice behind me on the Stair that sounded like mine. Turned around. Turned around. Nobody.",
    "Don't turn around a third time."] },
  { id: 'l17', d: 3, from: 'a bell-ringer', n: 'Seven little rules', lines: [
    "Speak softly. Wear the grey. Gather together. No lamp after dark. Bow to the Seven. Keep still. Mind the Eyes.",
    "They taught us these in our sleep, one a night, a week at a time, with the bells.",
    "I can't unlearn them. I've tried. You can't unhear a bell.",
    "But you can break them. One a night. A week at a time."] },
  { id: 'l18', d: 4, from: 'someone in the Halls', n: 'Pushed into a crack in the wall', lines: [
    "If you find me in the morning, standing somewhere in the hall, please don't tell them I was peaceful.",
    "Please don't let them write that down.",
    "I was scared. I was scared. I was scared.",
    "I was still in there."] },
  { id: 'l19', d: 6, from: 'a kiln worker', n: 'Scratched on a ladle', lines: [
    "The foreman says there's a gentleman who'll fix your face. He means the Glazers. He means the ladle.",
    "They told me they'd have to glaze my throat and steal the sound from the air to keep me quiet.",
    "So I'll be right there. I'll raise my hands. They'll have to tie me down with the wires.",
    "If you hear anyone, it's me."] },
  { id: 'l20', d: 7, from: 'Ode', n: 'Another echo', lines: [
    "Echoes in my room. Friend or foe? I don't know any more.",
    "There was one in the garden today wearing my coat, holding a torch that wasn't lit. Another echo wearing memories of me.",
    "It didn't look at me. It was busy lighting candles on the stones.",
    "Letters in my hands from a life I don't know. I'm going to keep writing them anyway."] },
  { id: 'l21', d: 8, from: 'Ode', n: 'The robe was white', lines: [
    "I had the dream again. The one with the Seat.",
    "The robe was white. The wire on my wrist was teal. Both of them were talking to me in the same voice.",
    "I couldn't tell which voice was real.",
    "When I woke my hands were warm. Both of them. Lamplight, carry me."] },
  { id: 'l22', d: 3, from: 'the Static', n: 'A strip of radio log', lines: [
    "Check, check. Anybody out there? Anybody?",
    "If you can hear this inside the walls: there's room by the fire, if you're cold.",
    "You don't have to do what you're told. We got no ceiling. We got no floor. Nobody knocking on the door.",
    "Leave a little room by the fire. Somebody else is coming tonight."] }
];

// lines the Static painted on the walls, by district (5: the gate)
export const TAGS = [null,
  ['STAY LOUD', 'KEEP IT LIT', 'HUM IT WRONG', 'NOT ALONE', 'KEEP MY LAMP LIT', 'TURN AROUND'],
  ['DASH THE POOLS', 'CARRY IT HIGH', 'THE WORD IS HUSH', 'BREAK NOT GLAZE', 'I CANT DRIFT OFF', 'ARE MY HANDS WHITE'],
  ['LET IT RING ON THEM', 'EVERY FACE HAS A NAME', 'CUT THE ROPE', 'WRONG NOTE', 'SEVEN LITTLE RULES', 'LAMPLIGHT CARRY ME'],
  ['THE EARS HAVE NAMES', 'SAY THEM OUT LOUD', 'VESPER SAW', 'LIGHT GETS IN', 'IF YOU HEAR ANYONE', 'I WAS STILL IN THERE'],
  ['YOU CANT KEEP ME', 'THE QUIET ENDS HERE', 'LEAVE A LITTLE ROOM'],
  ['NOT GLAZE BUT SKIN', 'LET IT CRACK', 'WE WERE CLAY ONCE', 'BREAK OFF THE GLAZE', 'NOT SOMEWHERE BEAUTIFUL'],
  ['SAY THEIR NAMES', 'THEY WERE NOT HONOURED', 'WAKE UP', 'ANOTHER ECHO', 'I WAS SCARED'],
  ['SEVEN SEATS ONE LAMP', 'NO MORE COUNCIL', 'THE ROBE IS A CAGE', 'THE ROBE WAS WHITE', 'WHICH VOICE IS REAL'],
  ['THE NOTE ENDS', 'LOUD AT LAST', 'BURNING SIGNAL BRIGHT']
];
