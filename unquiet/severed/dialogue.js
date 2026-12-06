// UNQUIET: what the Static say at the fire. Each conversation has a condition; the first unseen one that
// applies is told, highest priority first. Once the story ones are used up, the pool lines repeat.
// c: { runs, wins, last: { cause, room, where, won, quit }, furthest, hpLv, dmgLv, forkLv, embers }
const C = 'CALDER', P = 'PELL', O = 'ODE';

export const TALK = {
  calder: [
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
    { pool: true, lines: [[P, "Don't tell Calder, but I tuned the radio to pick up the city too. All you hear is the hum."]] }
  ]
};

export function pickTalk(who, c, seen) {
  const L = TALK[who]; if (!L) return null;
  const story = L.filter(t => !t.pool && !seen.includes(t.id) && t.when(c)).sort((a, b) => b.pri - a.pri);
  if (story.length) return story[0];
  const pool = L.filter(t => t.pool); return pool[Math.floor(Math.random() * pool.length)];
}
export function hasNew(who, c, seen) { return TALK[who].some(t => !t.pool && !seen.includes(t.id) && t.when(c)); }
