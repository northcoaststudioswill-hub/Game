// UNQUIET: what the Static say at the fire. Each conversation has a condition; the first unseen one that
// applies is told, highest priority first. Once the story ones are used up, the pool lines repeat.
// c: { runs, wins, last: { cause, room, where, won, quit }, furthest, hpLv, dmgLv, forkLv, embers, pages, proj }
const C = 'CALDER', P = 'PELL', O = 'ODE', K = 'ORSOLO', W = 'WREN';

export const TALK = {
  calder: [
    { id: 'c_tape', pri: 92, when: c => c.tapes.includes('t6'), lines: [
      [C, "Wren gave you my tape, then."],
      [O, "You hung the bell."],
      [C, "I hung the bell. I was proud of it. It was the truest thing I ever tuned."],
      [C, "Now go and be loud somewhere I can hear it. That's the only answer I've got."]] },
    { id: 'c_wake', pri: 100, when: c => c.runs === 0, lines: [
      [C, "You're awake. Good. Sit by the fire a minute."],
      [O, 'I was inside again. The city. The humming.'],
      [C, "That's Halcyon. Built to be quiet, and it wants you quiet too. The gate out is in its north wall. Cantor Orsolo keeps it."],
      [C, "When you're ready, the way back in is the salt arch, up north of camp. Pell can patch you up first."]] },
    { id: 'c_first_back', pri: 90, when: c => c.runs === 1 && !c.wins, lines: [
      [C, 'They carried you back. They always do.'],
      [O, 'How many times have I done this?'],
      [C, "More than you remember. Less than it takes. Waking up is the one part they can't do for you."]] },
    { id: 'c_win', pri: 95, when: c => c.last && c.last.won && c.wins === 1, lines: [
      [C, "You broke Orsolo's gate. We heard it from out here, the whole Saltreach did."],
      [O, 'It closed again behind me. I felt it.'],
      [C, "Gates do. But Hollis heard it too, and that's the part that matters. Rest. Then we go louder."]] },
    { id: 'c_bell', pri: 70, when: c => c.last && /bell/.test(c.last.cause), lines: [
      [C, 'A bell got you? Those yards were built so the Cantors could ring the whole district still.'],
      [C, "But a bell doesn't care who's standing near it. Get the Stilled between you and the ring and let it do your work."]] },
    { id: 'c_pool', pri: 70, when: c => c.last && /hush pool/.test(c.last.cause), lines: [
      [C, "The pools on the Stair. They drink sound. Stand in one and you'll feel your hands go to porcelain."],
      [O, "I couldn't hear myself."],
      [C, 'Dash across them. Never stand.']] },
    { id: 'c_warden', pri: 65, when: c => c.last && /Bellwarden/.test(c.last.cause), lines: [
      [C, 'Bellwardens are slow. They have to be: they carry the whole weight of the ring.'],
      [C, 'When they lift both arms, the ground under them goes violet. Be anywhere else.']] },
    { id: 'c_orsolo', pri: 80, when: c => c.last && /Orsolo/.test(c.last.cause) && !c.wins, lines: [
      [C, "You reached Orsolo. Most of us never saw his face."],
      [O, 'He talks like he is doing me a kindness.'],
      [C, "That's the worst of the Cantors. They believe it. Make noise when he sings. It breaks the ring before it reaches you."]] },
    { id: 'c_moth', pri: 60, when: c => c.last && /Moth/.test(c.last.cause), lines: [
      [C, 'Lantern moths follow your lamp. They spit hush at it.'],
      [C, 'Noise blinds them and clears what they spat. Save it for when the air goes violet.']] },
    { id: 'c_halls', pri: 75, when: c => c.furthest >= 7 && !c.wins, lines: [
      [C, 'The Listening Halls. Those ears in the walls are older than the Cantors.'],
      [O, 'Who carved them?'],
      [C, "Someone who wanted to hear the city. I like to think they'd have liked Saltwire."]] },
    { id: 'c_quit', pri: 85, when: c => c.last && c.last.quit, lines: [
      [C, 'You walked out on your own this time.'],
      [C, "That's allowed. The city will still be there. So will we."]] },
    { id: 'c_saltwire', pri: 50, when: c => c.runs >= 2, lines: [
      [C, "Hear that? Saltwire. They play from the roof of the old signal tower, every night."],
      [O, "Doesn't the city hear?"],
      [C, "That's the point. Halcyon can't stand it. Every song is a crack in the hush. Go find the radio by the crates if you want to listen."]] },
    { id: 'c_hollis', pri: 40, when: c => c.runs >= 4, lines: [
      [C, 'Orsolo is only the second of the seven. Hollis is the first.'],
      [O, 'What does Hollis want?'],
      [C, 'The same as all of them. A city where nobody has to feel anything. Hollis just means it most.']] },
    { id: 'c_pages', pri: 72, when: c => c.pages >= 1, lines: [
      [C, "Is that a lyric sheet? Let me see. That's Saltwire's hand, all right."],
      [O, 'It was stuck behind a Cantor notice.'],
      [C, "They leave them all over Halcyon. Someone always finds one when they need it. Keep them. Pin the rest on the board when you're back."]] },
    { id: 'c_pages_all', pri: 88, when: c => c.pages >= 8, lines: [
      [C, "Every page. You found every page they hid."],
      [C, "Saltwire will want to hear that. Next time they're out here, I think they'll play them for you."]] },
    { id: 'c_stage', pri: 74, when: c => c.proj.stage, lines: [
      [C, 'A stage. Out here, in the open, where Halcyon can see it.'],
      [O, 'Too loud?'],
      [C, 'Not even close.']] },
    { id: 'c_dummy', pri: 30, when: c => c.proj.dummy, lines: [[C, "Go on, hit the dummy. Pell glazed it so it cracks like the real thing. It doesn't hum, though. Small mercies."]] },
    { id: 'c_static', pri: 35, when: c => c.runs >= 3, lines: [
      [C, "We weren't always the Static. We were the ones who couldn't stop humming the wrong note."],
      [C, "The Cantors called it noise. We decided to keep it."]] },
    { pool: true, lines: [[C, 'Keep your wire wrapped and your lamp lit.']] },
    { pool: true, lines: [[C, "Every time you wake, you remember more of the songs. So do they."]] },
    { pool: true, lines: [[C, "Halcyon is built to be quiet. So make noise. The Cantors can't bear it."]] },
    { pool: true, lines: [[C, "Two doors, every time. Pick the one you need, not the one you want."]] },
    { pool: true, lines: [[C, 'The Stilled were people. Swing anyway. But remember them.']] }
  ],
  pell: [
    { id: 'p_hi', pri: 100, when: c => true, lines: [
      [P, "Ode! Over here. Name's Pell. I keep the Static's wire straight and their lamps lit."],
      [P, "Bring me tones from inside and I'll make you something that lasts. Wire for your hands, oil for your Rattle, a fork to tune your noise."]] },
    { id: 'p_rattle', pri: 60, when: c => c.runs >= 1, lines: [
      [P, "How's the Rattle swinging? I made it from a drainpipe and three cans of nails."],
      [O, 'It sings when it hits.'],
      [P, "It's supposed to. Three in a row and it really sings."]] },
    { id: 'p_porcelain', pri: 55, when: c => c.runs >= 2, lines: [
      [P, "Let me see your hands. Hm. The glaze comes off by the fire, but it leaves lines."],
      [P, "That's how the Stillness gets in: the porcelain starts at your fingers. Wire slows it. That's the theory, anyway."]] },
    { id: 'p_rich', pri: 50, when: c => c.embers >= 60, lines: [[P, "That's a lot of tones you're carrying around. Spend them. They don't do anything in your pockets."]] },
    { id: 'p_maxed', pri: 45, when: c => c.hpLv + c.dmgLv + c.forkLv >= 12, lines: [[P, "I'm running out of things to make you. Go break something so I have a reason."]] },
    { pool: true, lines: [[P, 'Wire for your hands, oil for your Rattle, a fork for your noise. Take your pick.']] },
    { pool: true, lines: [[P, "Saltwire's guitarist asked me for strings. I gave them fence wire. They said it was the best tone they'd ever had."]] },
    { pool: true, lines: [[P, "Don't tell Calder, but I tuned the radio to pick up the city too. All you hear is the hum."]] },
    { id: 'p_scrap', pri: 58, when: c => c.scrap >= 2, lines: [[P, "Is that scrap from inside? Pin it on the board, by the map. We'll build something with it."]] },
    { id: 'p_gear', pri: 62, when: c => c.runs >= 2, lines: [[P, "See the road case by the logs? Saltwire's old gear. A mic stand with a bad knee, and the last cymbals on the Saltreach."], [P, "Bring me tones and they're yours. And there's coats on the rail, if you're tired of rust."]] },
    { id: 'p_spark', pri: 60, when: c => c.runs >= 1, lines: [[P, "That coil on your belt is live wire off our own antenna. Throw it. It bites, and it bites whoever stands next to them too."], [P, "It winds back on its own. I made sure of that. Wire's not cheap out here."]] },
    { id: 'p_rack', pri: 52, when: c => c.proj.rack, lines: [[P, "I've started keeping spare gifts on the rack. Take one on your way out. Every time."]] }
  ],
  // scenes inside Halcyon. Ode, alone, the first time through the arch
  wren: [
    { id: 'w_hi', pri: 100, when: c => true, lines: [
      [W, "So you're Ode. Calder's been saying your name like it's a song he can't finish."],
      [O, "And you are?"],
      [W, "Wren. I keep time for Saltwire. Sticks, kit, the lot. When the band's on the tower, I'm the reason they stay together."],
      [W, "And I keep tapes. Before the Hush people recorded everything. Most of it's still in there, in drawers, under floors."],
      [W, "Find me one and I'll play it. The deck's right here."]] },
    { id: 'w_tape', pri: 90, when: c => c.tapes.length >= 1, lines: [
      [W, "You found one. You actually found one."],
      [W, "Put it in the deck. Go on. Every tape we play out here is a minute of Halcyon the Cantors didn't get to keep."]] },
    { id: 'w_t3', pri: 88, when: c => c.tapes.includes('t3'), lines: [
      [W, "That's us. That's the roof of the tower. That's me telling everybody to play in time."],
      [O, "You sound angry."],
      [W, "I was nineteen and the whole city was going quiet. I was terrified. Angry sounds better on tape."]] },
    { id: 'w_t5', pri: 87, when: c => c.tapes.includes('t5'), lines: [
      [W, "The choir tape. Did you hear him? Orsolo. Before."],
      [W, "He taught kids to sing. That's the part nobody out here likes to say. He loved it so much he wanted it to never end."],
      [O, "So he made everyone hold one note."],
      [W, "Forever. Yeah. That's what loving something too hard sounds like."]] },
    { id: 'w_all', pri: 95, when: c => c.tapes.filter(t => t !== 't6').length >= 5, lines: [
      [W, "Five. That's every tape I knew about."],
      [W, "There's one more. It's not from inside. Calder made it. He gave it to me and said: when Ode's found the rest."],
      [W, "It's in the deck now. I haven't listened. It's not mine to hear first."]] },
    { id: 'w_lost', pri: 80, when: c => c.lost.length >= 1, lines: [
      [W, "What's that you put on the shelf?"],
      [O, "One of the Stilled was holding it. When they broke, it was just... there."],
      [W, "Then it's ours to keep now. Somebody should remember what they were carrying."]] },
    { id: 'w_stick', pri: 86, when: c => c.lost.includes('x8'), lines: [
      [W, "..."],
      [W, "That's my stick. The other half. I snapped it on the last night on the tower and threw the end at a bell."],
      [W, "Someone picked it up. Someone in there kept it for nine years."],
      [W, "Thanks, Ode. Leave it on the shelf. I'll know where it is."]] },
    { id: 'w_stage', pri: 70, when: c => c.proj.stage, lines: [
      [W, "A stage. Out here. Pell, you absolute menace."],
      [W, "When the band comes out to the camp we'll play it properly. Loud enough for the wall to hear."]] },
    { id: 'w_layers', pri: 60, when: c => c.runs >= 3, lines: [
      [W, "You fight like a drummer, you know. You've got an echo half a beat behind you."],
      [O, "Two, actually."],
      [W, "Then you're a band. Use them."]] },
    { pool: true, lines: [[W, "Keep it in time in there. One, two, one two three."]] },
    { pool: true, lines: [[W, "Every room you clear, I can hear the hum drop a little. Out here. Swear it."]] },
    { pool: true, lines: [[W, "Bring me tapes. Bring me anything that makes a sound."]] }
  ],
  ode: [
    { id: 'o_first', pri: 100, when: c => c.runs === 0, lines: [
      [O, "The hum's louder in here. Like the whole city is holding one note."],
      [O, "Fine. I'll hum it wrong."]] },
    { pool: true, lines: [[O, 'Back in. Stay loud.']] }
  ],
  // Cantor Orsolo, at the north gate
  orsolo: [
    { id: 'k_meet', pri: 100, when: c => true, lines: [
      [K, "Ode. You've come all this way to make noise at a door."],
      [O, "It's a gate. And it's mine to open."],
      [K, 'Listen. Do you hear it? A whole city humming one note. No one in Halcyon has wept in nine years.'],
      [O, "No one's laughed, either."],
      [K, 'Laughter is a crack. I am the glaze. Be still, little lamp, and I will make you beautiful.'],
      [O, 'Stay loud.']] },
    { id: 'k_again', pri: 90, when: c => !c.wins, lines: [
      [K, 'Again? The Static send you back like a coin into a well.'],
      [O, "And you still haven't heard me land."]] },
    { id: 'k_won', pri: 95, when: c => c.wins >= 1, lines: [
      [K, 'I rebuilt my gate. Glaze sets. It always sets.'],
      [O, "Then I'll crack it again."]] },
    { pool: true, lines: [[K, 'Hush now.'], [O, 'No.']] },
    { pool: true, lines: [[K, 'Every note you play, I will tune.'], [O, 'Try.']] }
  ]
};

export function pickTalk(who, c, seen) {
  const L = TALK[who]; if (!L) return null;
  const story = L.filter(t => !t.pool && !seen.includes(t.id) && t.when(c)).sort((a, b) => b.pri - a.pri);
  if (story.length) return story[0];
  const pool = L.filter(t => t.pool); return pool[Math.floor(Math.random() * pool.length)];
}
export function hasNew(who, c, seen) { return TALK[who].some(t => !t.pool && !seen.includes(t.id) && t.when(c)); }
