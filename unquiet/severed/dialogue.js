// UNQUIET: what the Static say at the fire. Each conversation has a condition; the first unseen one that
// applies is told, highest priority first. Once the story ones are used up, the pool lines repeat.
// c: { runs, wins, last: { cause, room, where, won, quit }, lastHappen, lastOuts, lastTrb (what happened on the last run), furthest, hpLv, dmgLv, forkLv, glints, pages, proj }
const C = 'CALDER', P = 'PELL', O = 'ODE', K = 'ORSOLO', HL = 'HOLLIS', SB = 'SABLE', KS = 'KESH', V = 'VESPER';

export const TALK = {
  calder: [
    { id: 'c_end', pri: 99, when: c => c.ends >= 1 && !c.robe, lines: [
      [C, "You hear that?"],
      [O, "I don't hear anything."],
      [C, "Exactly. No hum. First night in nine years. Somebody in the Market is shouting at somebody else about plums."],
      [C, "It'll come back. Hollis will find another pair of hands. Glaze sets. But we'll be here, and the lamp will be lit."],
      [O, "Every night?"],
      [C, "Every night. That's the whole trick, Ode. There isn't a last time. There's just tonight."]] },
    { id: 'c_end_robe', pri: 99, when: c => c.ends >= 1 && c.robe, lines: [
      [C, "You came back in the robe."],
      [O, "I came back."],
      [C, "The hum stopped for an hour. Then it started again, a little different. A little more like you."],
      [C, "Take it off by my fire, Ode. Then go and do it again without it."]] },
    { id: 'c_inner', pri: 88, when: c => c.wins >= 1 && c.furthest >= 6, lines: [
      [C, "You didn't come straight home after the gate. You went in."],
      [O, "There were more of them in there. Kilns. Gardens. Seats."],
      [C, "We always said the gate was the way out. I think we said it so we wouldn't have to go in."],
      [C, "Pell's been digging. Under the wall. If you want to skip the market next time, ask Pell."]] },
    { id: 'c_vell', pri: 89, when: c => !!c.guards.e, lines: [
      [C, "Some of Vell's apprentices walked out of the Bellyard last night. Three of them. Still had rope burns on their hands."],
      [O, "He made them ring all day?"],
      [C, "All day and all night, for nine years. One of them asked me where the bells are out here. I told her there aren't any."],
      [C, "She sat by the fire and didn't say anything for an hour. Then she laughed."]] },
    { id: 'c_aurel', pri: 90, when: c => !!c.guards.a, lines: [
      [C, "Aurel. The one who built the ears."],
      [O, "He took his own eyes. He said it was so he'd only hear the hum."],
      [C, "He used to say a city should hear every voice in it. That was the whole point of the Halls. Nobody calls for help unheard."],
      [C, "Then they taught him which voice to listen for. Funny. The man who built the ears, and he ended up the one who couldn't hear us."]] },
    { id: 'c_aurel_lost', pri: 80, when: c => c.last && /Aurel|great ear/.test(c.last.cause) && !c.guards.a, lines: [
      [C, "The Listener got you."],
      [O, "He kept finding me. Every time I swung."],
      [C, "Then don't swing. Not at first. He goes where he heard you last, not where you are. Go quiet, let him lose you, and hit him out of the silence."],
      [C, "And Pell's coils. Throw one on the floor and he'll go and listen to it. He can't tell a crackle from a heartbeat."]] },
    { id: 'c_ismay', pri: 90, when: c => !!c.guards.i, lines: [
      [C, "The kids in camp slept through the night. All of them. First time since we've had kids in camp."],
      [O, "Ismay's quiet."],
      [C, "Ismay. She used to teach letters, you know. Before. Half the people out here learned to read off her."],
      [C, "Then she taught us the other thing, one rule a year, while we slept. Every time you break a rule they taught you asleep, you're a little more awake. You broke seven in one room."]] },
    { id: 'c_ismay_lost', pri: 80, when: c => c.last && /Ismay|council/.test(c.last.cause) && !c.guards.i, lines: [
      [C, "The Teacher."],
      [O, "She kept telling me what not to do. And every time I did what she said, she got stronger."],
      [C, "That's the whole of Halcyon in one woman. Don't keep her rules. Break them before the ring closes, and she cracks."],
      [C, "And empty the other seats before you go back. Every Cantor still sitting gets a say when the council rises."]] },
    { id: 'c_corra', pri: 89, when: c => !!c.guards.c, lines: [
      [C, "Somebody walked out of the Glazeworks this morning with her hands wrapped in rags. Wouldn't let anyone unwrap them."],
      [O, "Corra's?"],
      [C, "One of her firers. She said Corra glazed her own hands first, so the rest of them would see it didn't hurt. Then she said it did. It hurt the whole time."],
      [C, "Corra made the glass for every lamp in Halcyon, Ode. The ones we light. Remember that when you look at them."]] },
    { id: 'c_corra_lost', pri: 79, when: c => c.last && /Corra/.test(c.last.cause) && !c.guards.c, lines: [
      [C, "Corra. The potter."],
      [O, "She breathed on me and I couldn't make a sound. No flare. Nothing."],
      [C, "Glaze my throat and steal the sound. She's good at it. Get out of the pale before it sets, and break her kilns before you try her."],
      [C, "And when she coats herself, keep hitting. Glaze is hard but it isn't patient. Three cracks and it lets go."]] },
    { id: 'c_mereth', pri: 89, when: c => !!c.guards.m, lines: [
      [C, "The gardeners brought her lantern out. Mereth's."],
      [O, "Why would they want that?"],
      [C, "They tended those stones with her for years. She wasn't cruel to them. That's the hard part. She just thought sleeping was kinder than waking."],
      [C, "Pell thinks it'll burn teal if we ask it nicely. Pell thinks that about most things."]] },
    { id: 'c_tally', pri: 84, when: c => c.woken >= 25, lines: [
      [C, "Twenty-five marks on the wall now. More."],
      [O, "Do you know any of their names?"],
      [C, "Not one. That's not what the marks are for. They're so that when one of them walks out here, we can point and say: you're in there somewhere. Somebody counted you."]] },
    { id: 'c_rules', pri: 86, when: c => c.wins >= 1 && c.ruleN >= 1, lines: [
      [C, "You've been at the stone."],
      [O, "I'm taking them in with me. Some of them."],
      [C, "I learned all seven before I could read. My mother said them over me every night, very softly, the way the first one says to."],
      [C, "Carry them in if you want. Just make sure you're the one who decides when to put them down."]] },
    { id: 'c_rules_top', pri: 85, when: c => c.rulesBest >= 4, lines: [
      [C, "Four rules, and you still walked out the top."],
      [O, "They're heavier than they sound."],
      [C, "That's the trick of them. Pell left something grey in the gear case. Torn open at the collar. Wear it, or burn it, your call."]] },
    { id: 'c_row4', pri: 87, when: c => c.furthest >= 7, lines: [
      [C, "You were in the Garden."],
      [O, "Row four. I didn't stop."],
      [C, "...Good. Thank you."]] },
    { id: 'c_tape', pri: 92, when: c => c.tapes.includes('t6'), lines: [
      [C, "You played my tape, then. I wondered if you'd wait till I was asleep."],
      [O, "You hung the bell."],
      [C, "I hung the bell. I was proud of it. It was the truest thing I ever tuned."],
      [C, "Now go and be loud somewhere I can hear it. That's the only answer I've got."]] },
    { id: 'c_tape1', pri: 89, when: c => c.tapes.length >= 1, lines: [
      [C, "Is that a tape? From inside? Put it in the deck by the radio. Go on."],
      [C, "Before the Hush people recorded everything. Every minute we play out here is a minute the Cantors didn't get to keep."]] },
    { id: 'c_t3', pri: 84, when: c => c.tapes.includes('t3'), lines: [
      [C, "That's the first night on the tower. Nine years back. That's me, telling everyone to keep the lamp up."],
      [O, "You sound angry."],
      [C, "The whole city was going quiet. Angry sounds better on tape than terrified."]] },
    { id: 'c_t5', pri: 87, when: c => c.tapes.includes('t5'), lines: [
      [C, "The choir tape. You heard him. Orsolo, before."],
      [C, "He taught children to sing. Nobody out here likes to say it. He loved it so much he wanted it to never end."],
      [O, "So he made everyone hold one note."],
      [C, "Forever. That's what loving something too hard sounds like."]] },
    { id: 'c_tapes5', pri: 93, when: c => c.tapes.filter(t => t !== 't6').length >= 5, lines: [
      [C, "Five tapes. That's every one I knew was in there."],
      [C, "There's one more. It isn't from inside. I made it, a few weeks back, and I put it in the deck just now."],
      [C, "Listen when I'm not looking. Please."]] },
    { id: 'c_lost', pri: 78, when: c => c.lost.length >= 1, lines: [
      [C, "What's that you put on the shelf?"],
      [O, "One of the Stilled was holding it. When they broke, it was just there."],
      [C, "Then it's ours to keep. Somebody should remember what they were carrying."]] },
    { id: 'c_stick', pri: 83, when: c => c.lost.includes('x8'), lines: [
      [C, "A lampbearer's wick-hook. Snapped, and taped back together."],
      [C, "I snapped that on the tower, the last loud night, and threw the end at a bell. Somebody inside picked it up and kept it for nine years."],
      [C, "Somebody in there was still listening. Remember that, next time you swing."]] },
    { id: 'c_vesper', pri: 91, when: c => c.vesper, lines: [
      [C, "Vesper came. I saw the fire from here, over the wall."],
      [C, "The first time you went in, Hollis took you all the way. You were porcelain to the shoulders. Then that dragon came down out of the dark and broke you loose."],
      [O, "Why does it keep helping me?"],
      [C, "I've stopped asking why things help us. I just say thank you and keep the fire lit."]] },
    { id: 'c_hold', pri: 76, when: c => c.furthest >= 3, lines: [
      [C, "You're going deeper every time. Hollis feels that."],
      [C, "The pull you feel in there is Hollis trying to keep you. It took you whole, once. It won't again. Not while you keep moving."]] },
    { id: 'c_kesh', pri: 66, when: c => c.runs >= 1, lines: [
      [C, "Kesh came out of the salt the night Vesper brought you. Sat by your feet till you woke."],
      [C, "Be good to it. Things that choose you out here don't choose twice."]] },
    { id: 'c_wake', pri: 100, when: c => c.runs === 0, lines: [
      [C, "You're awake. Good. Sit by the fire a minute."],
      [O, 'I was inside again. The city. The humming.'],
      [C, "That's Halcyon. Built to be quiet, and it wants you quiet too. The gate out is in its north wall. Cantor Orsolo keeps it."],
      [C, "When you're ready, the way back in is the salt arch, up north of camp. Pell can patch you up first."]] },
    { id: 'c_first_back', pri: 90, when: c => c.runs === 1 && !c.wins, lines: [
      [C, 'They carried you back. They always do.'],
      [O, 'How many times have I done this?'],
      [C, "More than you remember. Less than it takes. Waking up is the one part they can't do for you."]] },
    // after a run: what happened in there, told back at the fire. Each is said once, the first time it comes up
    { id: 'c_fell', pri: 78, when: c => c.lastHappen.includes('fell'), lines: [
      [C, "You found it, didn't you. Where you went down last time."],
      [O, "My own torch. Still warm. And a letter in my handwriting I don't remember writing."],
      [C, "Then you wrote it for this. Keep it. The city remembers where you fell. Make sure you do too."]] },
    { id: 'c_proc_slip', pri: 74, when: c => c.lastOuts.includes('slipped'), lines: [
      [C, "A procession came through, and you let it pass?"],
      [O, "Six of them behind a bell. Not one of them looked up."],
      [C, "That's how the Honoured walk. Eyes down, hands down, all the way to the Spire. Most of the city learned to stand aside. You stood aside and kept your torch lit. That's different."]] },
    { id: 'c_proc_seen', pri: 74, when: c => c.lastOuts.includes('seen'), lines: [
      [C, "I hear you broke a procession."],
      [O, "One of them got too close. Then all of them turned at once."],
      [C, "They walk as one thing. Touch one and you've touched all of them. Next time, give them the whole room. They're not going anywhere you can't follow."]] },
    { id: 'c_chalk', pri: 71, when: c => c.lastHappen.includes('chalk'), lines: [
      [O, "Somebody drew arrows on the floor in there. Teal chalk. They led to a tin under a stone."],
      [C, "Children. Halcyon hushes the grown ones first. The small ones take longer. They keep humming the wrong songs."],
      [O, "There was a drawing in the tin. A lamp with a face."],
      [C, "Then somebody small has seen you go by and drawn you. Keep the drawing. That's the best thing anyone in there will ever give you."]] },
    { id: 'c_mirror', pri: 73, when: c => c.lastHappen.includes('mirror'), lines: [
      [O, "There was a mirror in one of the halls. The kind they hang so the hushed can check they're still white."],
      [C, "And what did you see?"],
      [O, "Me. Keeping count. Then it cracked."],
      [C, "Good. Mirrors in Halcyon only ever showed one thing. If it showed you something else, it wasn't built to survive that."]] },
    { id: 'c_uncalled', pri: 82, when: c => c.lastOuts.includes('uncalled'), lines: [
      [C, "Vesper came back hot tonight. Wings still smoking. Nobody called it."],
      [O, "I didn't. I was going down. Then there was fire."],
      [C, "That dragon has been listening to lamps go out for a long time. It knows the sound. It came for that sound once before, the first night."],
      [V, '...'],
      [C, "Don't count on it. But don't stop hoping for it either. That's the whole of the Static, really."]] },
    { id: 'c_bloom', pri: 72, when: c => c.lastOuts.includes('bloom'), lines: [
      [O, "Flowers came up where they fell. Teal ones. In the middle of a fight."],
      [C, "The gardeners say that's Mereth's garden, now there's nobody keeping it white. It grows where it wants. It grows where somebody stopped."],
      [O, "Walking through them felt like being patched up."],
      [C, "It would. Things that grow wild have always been on our side. They just took a while to hear about it."]] },
    { id: 'c_chorus', pri: 86, when: c => c.lastOuts.includes('chorus'), lines: [
      [C, "You're smiling. I don't think I've seen you come back smiling."],
      [O, "They came back. The ones I woke. They stood round the walls of a room and hummed. All wrong. On purpose."],
      [C, "That's what Halcyon sounds like now. Not quiet. Not right, either. Loud, and wrong, and theirs."],
      [C, "Hollis is still in there somewhere, Ode. But the city has started answering back. That was the whole point."]] },
    { id: 'c_hollis_look', pri: 77, when: c => c.lastHappen.includes('hollis'), lines: [
      [C, "You're shaking. What happened?"],
      [O, "Everything in the room stopped and looked at me. Every face. And Hollis talked through them."],
      [C, "He does that. He doesn't need a body when he has the whole city's eyes."],
      [C, "He looks because he can't find you any other way. Remember that. Being looked at means you're still loose."]] },
    { id: 'c_lamp_kept', pri: 66, when: c => c.lastTrb.includes('lamp'), lines: [
      [C, "Somebody's keeping a lamp lit in there. You saw it?"],
      [O, "In the middle of the floor. Fresh oil. My strikes felt heavier in its light."],
      [C, "Then there's somebody inside who still remembers what a lamp is for. Good. That's the whole job."]] },
    { id: 'c_bell_hour', pri: 64, when: c => c.lastTrb.includes('bell'), lines: [
      [C, "The bell hour. They ring it over a room and count everyone still inside it."],
      [C, "But a bell's note doesn't know who it's for. Stand where it hurts them more than you."]] },
    { id: 'c_glazer', pri: 68, when: c => c.last && /Glazer/.test(c.last.cause), lines: [
      [C, "A Glazer? The ones with the ladle?"],
      [O, "It threw something hot at my hands. They went white and stiff for a moment."],
      [C, "That's how they make the Honoured. A coat at a time. Hit them while they hop, before the ladle comes back up."]] },
    { id: 'c_penitent', pri: 66, when: c => c.last && /Penitent/.test(c.last.cause), lines: [
      [C, "A Penitent. They weave before they lunge, did you see?"],
      [C, "They miss once, they stagger. That's your opening. Stand still and they'll put you through the wall."]] },
    { id: 'c_stilled', pri: 55, when: c => c.last && /^a? ?Stilled/.test(c.last.cause), lines: [
      [C, "The Stilled got you. Just the Stilled."],
      [O, "There were a lot of them."],
      [C, "There always are. They were people once. Most of them still could be. Don't let them crowd you, and wake the ones you can."]] },
    { id: 'c_vell_lost', pri: 79, when: c => c.last && /Vell/.test(c.last.cause) && !c.guards.e, lines: [
      [C, "Vell. The Ringer."],
      [O, "She never says anything. She just rings."],
      [C, "Somebody tied her mouth shut a long time ago, and she decided she liked it. The bells say it for her. Watch which bell she reaches for."]] },
    { id: 'c_mereth_lost', pri: 79, when: c => c.last && /Mereth/.test(c.last.cause) && !c.guards.m, lines: [
      [C, "Mereth's garden."],
      [O, "She calls them the Honoured. She says she's keeping them warm."],
      [C, "She lights a stone for every one of them. Whatever else she is, she means it. Stay out of her lantern's ring when it turns red."]] },
    { id: 'c_signal', pri: 72, when: c => c.proj && c.proj.tower, lines: [
      [C, "We light the tower every night now. Burning signal bright."],
      [O, "I can see it from inside. From the Stair. My hands were white and I could still see it."],
      [C, "Peace, they vowed, from that Spire. That fire's the only promise anyone in this city has kept."]] },
    { id: 'c_rules7', pri: 71, when: c => c.ruleN >= 7, lines: [
      [C, "All seven rules. You're carrying every one of them in there."],
      [O, "They taught them to me in my sleep. I can say them without thinking."],
      [C, "Then think. Every time you break a rule they taught you asleep, you're a little more awake."]] },
    { id: 'c_echo', pri: 76, when: c => c.runs >= 4 || c.lastHappen.includes('echo'), lines: [
      [C, "You talk in your sleep. Different voices."],
      [O, "Echoes. Friend or foe, I can never tell. Some of them have my memories on."],
      [C, "Then they're friends. Nobody else would want them."]] },
    { id: 'c_lullaby', pri: 65, when: c => c.lastTrb.includes('lullaby'), lines: [
      [C, "You came out yawning. Was it the lullaby?"],
      [O, "The hum kept coming back. Softer every time. I nearly went down in the middle of a fight."],
      [C, "That's how most of them went quiet. Not a fight. A song, and a long day, and nobody to keep them moving."],
      [C, "Keep your lamp lit. Keep swinging. Don't let it get you still."]] },
    { id: 'c_hear', pri: 68, when: c => c.lastHappen.includes('hear'), lines: [
      [O, "Somebody was hiding in a barrel. Humming the wrong notes so they wouldn't go under."],
      [C, "If you hear anyone. That's the oldest thing the Static ever said. Before the radio. Before the tower."],
      [C, "Hum wrong and listen. If somebody hums wrong back, you're not the only one awake."]] },
    { id: 'c_verses', pri: 60, when: c => c.verses.length >= 6, lines: [
      [C, "You've been humming. Not the city's hum. Ours."],
      [O, "Lines keep coming back to me. Things I've done in there turn into words."],
      [C, "That's how the lamp songs got written. Somebody lived them first. Write the lines down. They're yours."]] },
    { id: 'c_petition', pri: 69, when: c => c.lastHappen.includes('petition'), lines: [
      [C, "You read a petition in the Seats. What did it ask for?"],
      [O, "Small things. A lamp on the north wall. Somebody's brother."],
      [C, "They still write them. Even now. Even knowing nobody reads them."],
      [O, "I read it. I signed it."],
      [C, "Then somebody read it."]] },
    { id: 'c_lanterns', pri: 72, when: c => c.lastHappen.includes('lanterns'), lines: [
      [C, "We saw lights go up over the wall. Little ones. Paper."],
      [O, "Somebody let them go from the floor. I walked under as many as I could."],
      [C, "Lamplight, carry me. My mother used to sing that. I didn't know anyone in there still knew it."]] },
    { id: 'c_relic', pri: 70, when: c => c.lastRelics.length > 0, lines: [
      [C, "You came back smelling of candle wax."],
      [O, "A cairn. Three stones and a candle, and something left on top under a seal."],
      [C, "The ones before you. When they couldn't carry a thing any further, they set it down where the next one would look."],
      [O, "It cost me something to carry it."],
      [C, "It cost them more to put it down."]] },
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
      [C, "That's the worst of the Cantors. They believe it. Flare when he sings. It burns the ring away before it reaches you."]] },
    { id: 'c_moth', pri: 60, when: c => c.last && /Moth/.test(c.last.cause), lines: [
      [C, 'Lantern moths follow your lamp. They spit hush at it.'],
      [C, 'Light blinds them. Swat their spit with your torch and it goes right back at them.']] },
    { id: 'c_halls', pri: 75, when: c => c.furthest >= 7 && !c.wins, lines: [
      [C, 'The Listening Halls. Those ears in the walls are older than the Cantors.'],
      [O, 'Who carved them?'],
      [C, "Someone who wanted to hear the city. I like to think they wanted to hear the city laugh."]] },
    { id: 'c_quit', pri: 85, when: c => c.last && c.last.quit, lines: [
      [C, 'You walked out on your own this time.'],
      [C, "That's allowed. The city will still be there. So will we."]] },
    { id: 'c_saltwire', pri: 50, when: c => c.runs >= 2, lines: [
      [C, "See that blink, way off past the wall? The old signal tower. We light a lamp on its roof, every night."],
      [O, "Doesn't the city hear?"],
      [C, "That's the point. Halcyon can't stand it. Every night it burns is a crack in the hush. Somebody in there is always watching for it."]] },
    { id: 'c_hollis', pri: 40, when: c => c.runs >= 4, lines: [
      [C, 'Orsolo is only the second of the seven. Hollis is the first.'],
      [O, 'What does Hollis want?'],
      [C, 'The same as all of them. A city where nobody has to feel anything. Hollis just means it most.']] },
    { id: 'c_pages', pri: 72, when: c => c.pages >= 1, lines: [
      [C, "Is that a letter? Let me see. ...Ode, that's your handwriting."],
      [O, "I don't remember writing it."],
      [C, "You never do. You've been leaving them for yourself for years. Keep them. Every one is a step you don't have to learn twice."]] },
    { id: 'c_pages_all', pri: 88, when: c => c.pages >= 8, lines: [
      [C, "Every page. You found every page they hid."],
      [C, "Read them in order sometime. You've been telling yourself a story. I think it ends outside."]] },
    { id: 'c_stage', pri: 74, when: c => c.proj.stage, lines: [
      [C, 'A lamp platform. Out here, in the open, where Halcyon can see it.'],
      [O, 'Too bright?'],
      [C, 'Not even close.']] },
    { id: 'c_dummy', pri: 30, when: c => c.proj.dummy, lines: [[C, "Go on, hit the dummy. Pell glazed it so it cracks like the real thing. It doesn't hum, though. Small mercies."]] },
    { id: 'c_static', pri: 35, when: c => c.runs >= 3, lines: [
      [C, "We weren't always the Static. We were the ones who couldn't stop humming the wrong note."],
      [C, "The Cantors called it noise. We decided to keep it."]] },
    { pool: true, lines: [[C, 'Keep your wire wrapped and your lamp lit.']] },
    { pool: true, lines: [[C, "Every time you wake, you remember a little more. So does Hollis."]] },
    { pool: true, lines: [[C, "Halcyon is built to be dark and quiet. So keep it lit. The Cantors can't bear it."]] },
    { pool: true, lines: [[C, "Two doors, every time. Pick the one you need, not the one you want."]] },
    { pool: true, lines: [[C, 'The Stilled were people. Swing anyway. But remember them.']] }
  ],
  pell: [
    { id: 'p_peal', pri: 80, when: c => c.lastOuts.includes('peal'), lines: [
      [P, "Were the apprentices in there? Vell's lot? They took a bell off the washing line this morning and I haven't seen it since."],
      [O, "They were on a roof, ringing it. Wrong. Every toll, the hushed lost the count."],
      [P, "Wrong on purpose. That's the only way they know how to ring now. Forty years of ringing it right for Vell."],
      [P, "I'll make them a better clapper. Something with a crack in it. If you're going to ring a bell wrong, it should sound like it means it."]] },
    { id: 'p_settle', pri: 56, when: c => c.runs >= 2, lines: [
      [P, "We've got neighbours. Did you see? A woman from the Market. Sold lamp oil."],
      [O, "Is that bad?"],
      [P, "It's wonderful! It's also four more mouths and one cookpot. I'm building a second cookpot. Don't tell Calder, he'll want to name it."]] },
    { id: 'p_woken', pri: 72, when: c => c.lastHappen.includes('woken'), lines: [
      [P, "Somebody threw you a balm from a window? In there?"],
      [O, "Someone I woke. They shouted 'lampbearer' and rang a hand bell backwards."],
      [P, "Backwards! Ha. That's the best thing I've heard all year. They're making noise on purpose now."],
      [P, "Wake enough of them and you won't be the only one carrying light in there."]] },
    { id: 'p_glazer', pri: 66, when: c => c.last && /Glazer/.test(c.last.cause), lines: [
      [P, "You smell like the Glazeworks. Kiln-ash and teeth."],
      [P, "Glazers carry the crock on their backs. Break the crock and they're just people with spoons. Very angry people with spoons."]] },
    { id: 'p_wire', pri: 71, when: c => c.verses.includes('l_wires') || (c.last && /Wirebinder/.test(c.last.cause)), lines: [
      [P, "Let me see your wrist. That's a wire burn. Teal."],
      [O, "Stilled in white robes. They threw it like a line and reeled me in."],
      [P, "That's our wire. That's tower wire. They've been cutting it off the old masts and using it to tie people down."],
      [P, "Hit the one holding it. Or pull. It's good wire but it's not that good. I know, I spliced half of it."]] },
    { id: 'p_signal', pri: 69, when: c => c.lastHappen.includes('signal'), lines: [
      [P, "Was that you? The fire, over the inner wall?"],
      [O, "An old beacon. It still took."],
      [P, "Calder was up the tower like a cat. We threw the whole kit over. Did it land?"],
      [O, "Right at my feet."],
      [P, "Ha! Burning signal bright. Light another one and I'll throw the good balm."]] },
    { id: 'p_aurel', pri: 71, when: c => !!c.guards.a, lines: [
      [P, "He went for my coil? Like, properly went for it?"],
      [O, "Pounced on it."],
      [P, "Thirty years of listening and he fell for a bit of wire I wound on a cotton reel. I'm having that on a sign."]] },
    { id: 'p_ismay', pri: 71, when: c => !!c.guards.i, lines: [
      [P, "I keep almost doing it. Keeping my teeth together. Then I remember, and I open my mouth and just... say something."],
      [P, "Anything. Anything at all. Turnips."],
      [O, "Turnips."],
      [P, "See? Nobody came. Nobody's coming."]] },
    { id: 'p_corra', pri: 70, when: c => !!c.guards.c, lines: [
      [P, "Corra's silent? The Corra? The lamp-glass Corra?"],
      [P, "My mum's lamps had her chimneys on them. Her mark on every one, a little cup pressed into the glass."],
      [P, "...I'm going to go and look at our lamps for a bit. Don't follow me."]] },
    { id: 'p_firing', pri: 63, when: c => c.lastTrb.includes('firing'), lines: [
      [P, "Your coat's scorched in rings. They fired the kilns on you?"],
      [O, "The floor glowed before it went. Orange, then white."],
      [P, "Kiln-floors take a breath before they fire. Same as a singer. Watch for the breath, then be somewhere else."],
      [P, "And put a Stilled on the hot spot if you can. Glaze doesn't care whose feet it's under."]] },
    { id: 'p_kilndoor', pri: 70, when: c => c.lastHappen.includes('kilndoor'), lines: [
      [O, "There was someone bricked into a kiln. Knocking. Three, then three."],
      [P, "And you let them out."],
      [O, "They laughed. Like they'd forgotten what their own voice did."],
      [P, "That's the sound I'm building all this for, you know. Not the bells. That."]] },
    { id: 'p_drill', pri: 60, when: c => c.lastTrb.includes('drill'), lines: [
      [P, "The drill, huh. All of them stepping on the count?"],
      [O, "Faster, all together, like one machine."],
      [P, "Machines have a beat. Beats have gaps. Swing between the counts and you'll be fine. Probably."]] },
    { id: 'p_relic', pri: 62, when: c => c.relics >= 3, lines: [
      [P, "Those things off the cairns. A mallet, a shell, a spool of my wire. That's my wire, Ode."],
      [O, "Somebody carried it in before I was born."],
      [P, "Then somebody had good taste. Bring the spool back one day. I want to see who wound it."]] },
    { id: 'p_tunnel', pri: 85, when: c => c.wins >= 1, lines: [
      [P, "So. You broke a gate, and now everyone wants to go through it."],
      [P, "I can get you under the wall. Six scrap of timber and a lot of my patience. Pin it on the board."],
      [O, "Where does it come up?"],
      [P, "In the Glazeworks. It's hot and it smells like teeth. You'll love it."]] },
    { id: 'p_hi', pri: 100, when: c => true, lines: [
      [P, "Ode! Over here. Name's Pell. I keep the Static's wire straight and their lamps lit."],
      [P, "Bring me glints from inside and I'll make you something that lasts. Wire for your hands, oil for your torch, a mirror for your flare."]] },
    { id: 'p_rattle', pri: 60, when: c => c.runs >= 1, lines: [
      [P, "How's the torch? I built the cage, but the flame's not mine. It was lit when Vesper dropped you here."],
      [O, 'It burns teal. Is that normal?'],
      [P, "Nothing about you is normal, Ode. Three swings in a row and it really roars."]] },
    { id: 'p_porcelain', pri: 55, when: c => c.runs >= 2, lines: [
      [P, "Let me see your hands. Hm. The glaze comes off by the fire, but it leaves lines."],
      [P, "That's how the Stillness gets in: the porcelain starts at your fingers. Wire slows it. That's the theory, anyway."]] },
    { id: 'p_badge', pri: 96, when: c => c.lost && c.lost.includes('x1'), lines: [
      [P, "That badge on the shelf. The brass one with the flame."],
      [P, "...I'm going to polish it. Every morning. Don't say anything."]] },
    { id: 'p_rich', pri: 50, when: c => c.embers >= 60, lines: [[P, "That's a lot of glints you're carrying around. Spend them. They don't do anything in your pockets."]] },
    { id: 'p_maxed', pri: 45, when: c => c.hpLv + c.dmgLv + c.forkLv >= 12, lines: [[P, "I'm running out of things to make you. Go break something so I have a reason."]] },
    { pool: true, lines: [[P, 'Wire for your hands, oil for your torch, a mirror for your flare. Take your pick.']] },
    { pool: true, lines: [[P, "Sable asked me for a lamp that doesn't show from above. I said that's just a box. She said exactly."]] },
    { pool: true, lines: [[P, "Don't tell Calder, but I tuned the radio to pick up the city too. All you hear is the hum."]] },
    { id: 'p_scrap', pri: 58, when: c => c.scrap >= 2, lines: [[P, "Is that scrap from inside? Pin it on the board, by the map. We'll build something with it."]] },
    { id: 'p_gear', pri: 62, when: c => c.runs >= 2, lines: [[P, "See the case by the logs? Old lampbearer kit. A lamplighter's pike, wire hooks, a clapper from the Bellyard."], [P, "Bring me glints and they're yours. And there's coats on the rail, if you're tired of rust."]] },
    { id: 'p_spark', pri: 60, when: c => c.runs >= 1, lines: [[P, "That coil on your belt is live wire off our own antenna. Throw it. It bites, and it bites whoever stands next to them too."], [P, "It winds back on its own. I made sure of that. Wire's not cheap out here."]] },
    { id: 'p_rack', pri: 52, when: c => c.proj.rack, lines: [[P, "I've started keeping spare gifts on the rack. Take one on your way out. Every time."]] }
  ],
  sable: [
    { id: 's_hi', pri: 100, when: c => true, lines: [
      [SB, "So you're the one Vesper dropped by the fire. I'm Sable. I carry things in and out of Halcyon."],
      [O, 'Through the gate?'],
      [SB, "Through the drains. Nobody watches the drains. Nobody ever watches the drains."],
      [SB, "I taught you to dash twice, you know. You don't remember. Doesn't matter. Your feet do."],
      [SB, "Bring me glints and I'll get you things. Soles, pockets, salt for the dragon."]] },
    { id: 's_wager_won', pri: 79, when: c => c.lastOuts.includes('wager'), lines: [
      [SB, "Don't. Don't say it."],
      [O, 'The candle was still lit.'],
      [SB, "I know it was still lit. I've been on the drain roof since you went in, listening for the candle going out. It never went out."],
      [SB, "Fine. Keep the stake. Next one's harder. I'm already writing it."]] },
    { id: 's_wager_lost', pri: 78, when: c => c.lastOuts.includes('wager_lost'), lines: [
      [SB, "So. About my candle."],
      [O, "It was a very short candle."],
      [SB, "It was a perfectly ordinary candle. You were a very slow lampbearer."],
      [SB, "I'll leave another. Bets are how I know you're still going back in. Nobody makes a wager with somebody they think is done."]] },
    { id: 's_asleep', pri: 76, when: c => c.lastHappen.includes('asleep'), lines: [
      [SB, "Did you find the sleepers? Since Aurel went deaf, the Halls don't listen for him. Half of them just stand there."],
      [O, "Standing asleep. I walked right up to one."],
      [SB, "Did you? Quiet feet. I taught you that. Your feet remember, even if you don't."],
      [SB, "Next time, don't swing at the first one. Find the middle of them, then swing. Make it count."]] },
    { id: 's_dark', pri: 68, when: c => c.lastTrb.includes('dark') || (c.last && /Snuffer/.test(c.last.cause)), lines: [
      [SB, "Snuffers. I hate Snuffers. They come through the drains sometimes, putting out lamps nobody's using."],
      [O, "They put out a whole room. I could only see as far as my torch."],
      [SB, "That's all you ever see anyway. They just make you notice. Keep your back to a wall and your torch out front."]] },
    { id: 's_foe', pri: 77, when: c => c.lastHappen.includes('foe'), lines: [
      [SB, "You keep looking at your hands."],
      [O, "There was one of me in there. My coat. My torch. Its hands were white, and it knew how I swing."],
      [SB, "Echoes in your room. Friend or foe."],
      [O, "Foe."],
      [SB, "Some of them are. The city keeps what it takes off you and makes it walk around. Your hands are your colour, Ode. I'm looking at them."]] },
    { id: 's_hands', pri: 63, when: c => c.lastTrb.includes('hands'), lines: [
      [SB, "Hands out of the walls? Yeah. I used to bolt the doors and shade the windows and they'd still come through the plaster."],
      [SB, "They only take. They never keep hold long. Break the wrist and it gives it all back, and then some, out of shame."]] },
    { id: 's_aurel', pri: 67, when: c => !!c.guards.a, lines: [
      [SB, "I ran under the Listening Halls for six years. Barefoot. You learn where every loose tile is."],
      [SB, "He knew my step. I'm sure he did. He just never got up for it. I think he liked hearing someone run."]] },
    { id: 's_ismay', pri: 67, when: c => !!c.guards.i, lines: [
      [SB, "She had me in her schoolroom once. Seven slips pinned to the wall, one under the other. We copied them out until our hands cramped."],
      [SB, "I kept my copy. Thought I'd burn it someday."],
      [SB, "...I think I'll just leave it in a drawer, now. It doesn't mean anything any more. That's better than burning."]] },
    { id: 's_corra', pri: 66, when: c => !!c.guards.c, lines: [
      [SB, "I used to carry her orders. Corra's. Little slips of paper: so many cups, so many coats, by morning."],
      [SB, "Never names. Just cups. I didn't know they were people till I saw the cooling yard."]] },
    { id: 's_vigil', pri: 63, when: c => c.lastTrb.includes('vigil'), lines: [
      [SB, "Porcelain mourners with candles. In the Garden?"],
      [O, "While the candles burned, nothing I hit would break properly."],
      [SB, "Grief's a good armour. That's why they hand it out. Put the candles out first, say sorry after."]] },
    { id: 's_session', pri: 62, when: c => c.lastTrb.includes('session'), lines: [
      [SB, "The Seven Seats were sitting? With you in the room?"],
      [O, "Lines came down across the floor. Anyone under one was judged."],
      [SB, "They only ever rule in straight lines. Stand crooked. Make them rule on each other."]] },
    { id: 's_namestone', pri: 74, when: c => c.lastHappen.includes('namestone'), lines: [
      [SB, "You found a stone with your name on it."],
      [O, "'Honoured. Kept.' Fresh flowers. New candle."],
      [SB, "Did you leave it?"],
      [O, "I broke it."],
      [SB, "Good. Nobody gets to keep you. Not even somebody who means well."]] },
    { id: 's_tide', pri: 62, when: c => c.lastTrb.includes('tide'), lines: [
      [SB, "You came out of a rising room. The hush was in your hair."],
      [SB, "It comes in from the walls, slow, like water under a door. Don't clean the room. Just leave it."]] },
    { id: 's_kites', pri: 64, when: c => c.lastTrb.includes('kites') || (c.last && /Kite/.test(c.last.cause)), lines: [
      [SB, "Kites. Hollis flies them over the roofs. Everything they see, he sees."],
      [O, "One looked right at me."],
      [SB, "Then look back. They hate that. Hit it while its eye is open."]] },
    { id: 's_hold', pri: 90, when: c => c.furthest >= 2, lines: [
      [SB, "You felt it in there, didn't you. The pull. Like a hand on the back of your coat."],
      [O, "Something wanted me to stay."],
      [SB, "Hollis. The First Cantor. The deeper you go, the closer Hollis gets. That's how it had you the first time."],
      [SB, "Don't fight it with your arms. Dash. It can't hold what won't stay still."]] },
    { id: 's_vesper', pri: 85, when: c => c.vesper, lines: [
      [SB, "Vesper came for you. Inside the walls."],
      [SB, "Nine years I've been leaving salt out on the flats for that dragon. It's never once come when I called."],
      [O, "Maybe you're not loud enough."],
      [SB, "...Maybe I'm not. Keep burning, Ode."]] },
    { id: 's_dema', pri: 70, when: c => c.runs >= 3, lines: [
      [SB, "Want to know what's under Halcyon? Pipes. Miles of them. Every one hums the note."],
      [SB, "The Cantors built the city to hold that one note. Everyone inside gets glazed a coat at a time, until they hold it too."],
      [SB, "So crack the glaze. Wake one. Light one lamp. That's all we've ever done."]] },
    { id: 's_letters', pri: 75, when: c => c.pages >= 2, lines: [
      [SB, "You're finding your own letters now. I carried some of them in for you, you know. Hid them where you'd look."],
      [O, "You read them?"],
      [SB, "Courier's oath: never. ...Mostly never."]] },
    { pool: true, lines: [[SB, "Drains are quiet. Quiet is safe. In there, quiet is the trap."]] },
    { pool: true, lines: [[SB, "Two dashes. Never stop at one."]] },
    { pool: true, lines: [[SB, "Feet, pockets, dragon. Pick one."]] }
  ],
  kesh: [
    { id: 'k_hi', pri: 100, when: c => true, lines: [
      [KS, '(a small grey creature looks up from a nest of wire and wool. Its antlers glow like frost at dawn.)'],
      [O, "Hi. You're Kesh?"],
      [KS, '(it chirps once, and presses its head against Ode\'s hand. The porcelain on Ode\'s fingers goes warm.)'],
      [O, "...You've done that before. Haven't you."],
      [KS, '(it chirps twice. Yes.)']] },
    { id: 'k_antlers', pri: 95, when: c => !c.horns && (c.wins >= 1 || c.furthestRoom >= c.rooms || c.runs >= 4), lines: [
      [KS, '(Kesh looks at the arch, toward the Cantors, then at Ode\'s hands. It makes a low sound Ode hasn\'t heard before.)'],
      [KS, '(then it lowers its head, braces against a rock, and wrenches. One antler snaps off with a sound like ice breaking. Then the other.)'],
      [O, "Kesh, no, what are you doing?"],
      [KS, '(it pushes them into Ode\'s hands. They are salt, and they are light, and they hum against the glaze. The Cantors are mostly glaze now.)'],
      [O, "...For them. These are for the Cantors."],
      [KS, '(one chirp. Then it curls into the nest. Small new nubs are already glowing where the antlers were.)']] },
    { id: 'k_kite', pri: 75, when: c => c.lastHappen.includes('kite'), lines: [
      [KS, '(Kesh is standing on the rock, ears up, watching the sky over the wall.)'],
      [O, "A kite came back for me in there. One I let go. It had warm eyes."],
      [KS, '(two chirps, and then a long trill that goes up at the end. Kesh does not take its eyes off the sky.)']] },
    { id: 'k_vesper', pri: 80, when: c => c.vesper, lines: [
      [KS, '(Kesh stares at the sky toward Vesper\'s rock, ears flat, tail very still.)'],
      [O, "You know the dragon?"],
      [KS, '(three chirps, fast. Then it hides its face in Ode\'s coat. Respect, maybe. Or a very old argument.)']] },
    { pool: true, lines: [[KS, '(Kesh chirps and leans on Ode\'s boot.)']] },
    { pool: true, lines: [[KS, '(Kesh is asleep. Its antlers glow a little brighter every time Ode breathes out.)']] },
    { pool: true, lines: [[KS, '(Kesh drops a pebble of salt at Ode\'s feet. A gift. Clearly a gift.)']] }
  ],
  vesper: [
    { id: 'v_hi', pri: 100, when: c => true, lines: [
      [V, '(the dragon is coiled on the rock, enormous, its scales the colour of deep water. One teal eye opens.)'],
      [O, "You carried me out. The first time. Hollis had me and you carried me over the wall."],
      [V, '(a sound like a forge breathing. The eye closes. Then opens again.)'],
      [O, "Why me?"],
      [V, '(it lifts its head toward the wall of Halcyon and lets out a slow plume of teal fire into the dark. An answer, or a warning. Maybe both.)']] },
    { pool: true, lines: [[V, '(Vesper breathes slowly. The salt under it has gone to glass.)']] },
    { pool: true, lines: [[V, '(one eye follows Ode across the camp, patient as a lamp.)']] }
  ],
  // the camp's people, met inside Halcyon after a room is cleared. Each tells a story, then gives a gift
  meet_calder: [
    // Calder's story, told a piece at a time: the apprentice who tuned the bells, and let go of the rope
    { id: 'mc_1', pri: 100, when: c => true, lines: [
      [C, "Don't look so surprised. I used to know these streets better than anyone."],
      [C, "I was a Cantor's apprentice. I tuned the bells. I walked these roads every night with a tuning fork and a lamp."],
      [C, "Take something. Then get moving. I can't stay long. It still knows my name in here."]] },
    { id: 'mc_2', pri: 95, when: c => c.here === 1, lines: [
      [C, "That fountain, back there. Before the Hush, people threw coins in it and said their wishes out loud."],
      [C, "Out loud. That was the rule. The Cantors drained it first."],
      [C, "Here. My wish is that you get out. Take it."]] },
    { id: 'mc_bell', pri: 90, when: c => c.seen.includes('mc_1') && c.here >= 2, lines: [
      [C, "Bell three. You'll pass it in the Bellyard. I tuned that one myself."],
      [C, "The night of the Hush they rang all seven at once. Every apprentice on a rope. I was holding bell three."],
      [O, "And you rang it?"],
      [C, "...Pick something. I'll tell you the rest when you're further in."]] },
    { id: 'mc_rope', pri: 85, when: c => c.seen.includes('mc_bell') && c.here >= 3, lines: [
      [C, "The rest. The bells started, and I felt the hum come up the rope into my hands. Warm. Kind, almost."],
      [C, "Hollis said rest sounds like nothing. My hands were going white, and it felt like nothing. It felt like rest."],
      [C, "So I let go of the rope. That's all leaving ever was. You just let go of the rope."],
      [C, "Bell three never rang true after that. It's the one that's flat. Listen for it."]] },
    { id: 'mc_ode', pri: 80, when: c => c.seen.includes('mc_rope') && c.here >= 4, lines: [
      [C, "The first time I found you, you were sitting under the gate humming the wrong note. Over and over."],
      [C, "I didn't know about Vesper yet. I didn't know you'd keep coming back."],
      [O, "Do I always come back?"],
      [C, "So far. Don't make me find out the other way. Take one."]] },
    { id: 'mc_3', pri: 75, when: c => c.wins >= 1, lines: [
      [C, "You broke Orsolo's gate. I heard it from the fire."],
      [C, "Hollis heard it too. The hold will be worse now. Hollis knows your name."],
      [C, "So I came to give you something to burn with. Choose."]] },
    { pool: true, lines: [[C, "Keep it lit, Ode. Choose something. Go."]] },
    { pool: true, lines: [[C, "Listen. Bell three, still flat. Good. Take something."]] }
  ],
  meet_pell: [
    // Pell's story: a lamplighter's kid, looking for one brass badge
    { id: 'mp_1', pri: 100, when: c => true, lines: [
      [P, "Ode! Over here! Don't hit me, it's Pell!"],
      [P, "I followed the wire. You leave a trail of glints, you know that? It's very easy to follow."],
      [P, "I brought tools. Pick something. Quick, before a moth notices my lamp."]] },
    { id: 'mp_2', pri: 95, when: c => c.here === 1 || c.seen.includes('mp_1'), lines: [
      [P, "Look at this. Lamp brackets. Every street had them, before. Hundreds of lamps."],
      [P, "The lamplighters were the first ones the Cantors went after. Light keeps people awake, Calder says."],
      [P, "Anyway! Gifts. I made these on the way in."]] },
    { id: 'mp_mum', pri: 90, when: c => c.seen.includes('mp_2'), lines: [
      [P, "My mum lit this stretch. Forty-one lamps, every night, a ladder and a long pole."],
      [P, "She wore a brass badge with a flame on it. Polished it every morning. She said a badge is a promise you wear."],
      [P, "If a Stilled ever drops one... I'm not asking. I'm just saying. If."],
      [P, "Gift! Here. Pick."]] },
    { id: 'mp_badge', pri: 99, when: c => c.lost.includes('x1') && c.seen.includes('mp_mum'), lines: [
      [P, "Ode. The badge on the shelf at camp. The brass one."],
      [P, "Nine years of dark, and someone kept it polished. She kept it polished."],
      [P, "So she's still in here. Somewhere. Still keeping a promise."],
      [P, "...Take the good one. Please. I made it for this."]] },
    { id: 'mp_torch', pri: 85, when: c => c.seen.includes('mp_mum') && c.here >= 3, lines: [
      [P, "How's the torch holding up? The cage is from a market lantern. Her lantern, actually."],
      [P, "The flame's the Static's. It's never been out. Not once, since the Hush. We pass it hand to hand."],
      [P, "So don't drop it. Ha. Pick something."]] },
    { pool: true, lines: [[P, "Quick, quick. Pick one. I'm not built for in here."]] },
    { pool: true, lines: [[P, "I counted the lamp brackets on the way. Still forty-one. Take one."]] }
  ],
  meet_sable: [
    // Sable's story: the Cantors' courier who started carrying the other way
    { id: 'ms_1', pri: 100, when: c => true, lines: [
      [SB, "Up through the grate. Told you. Nobody watches the drains."],
      [SB, "I carry letters in, for the ones still awake behind the shutters. You'd be surprised how many."],
      [SB, "Here. Courier's gift. Don't tell Pell I can pick locks."]] },
    { id: 'ms_2', pri: 95, when: c => c.here >= 2, lines: [
      [SB, "The hold is strong down here. I can feel it on my teeth."],
      [SB, "When it pulls, don't freeze. Freezing is what it wants. Move."],
      [SB, "Take one. I'm gone in ten seconds."]] },
    { id: 'ms_job', pri: 90, when: c => c.seen.includes('ms_1'), lines: [
      [SB, "See the notices pasted over the Static's walls? I used to carry those. Courier for the Cantors. Best legs in Halcyon."],
      [SB, "One night a stack came back from the printer still wet, and under the paste I could read what they were covering."],
      [SB, "KEEP IT LIT. Thirty times. I peeled one back and read it again. Then I started carrying the other way."],
      [SB, "Anyway. Gift."]] },
    { id: 'ms_letters', pri: 88, when: c => c.seen.includes('ms_job') && c.pages >= 2, lines: [
      [SB, "Those letters you keep finding. Signed Ode."],
      [O, "I don't remember writing them."],
      [SB, "You write them at the fire, the night before you go in. You never remember. I carry them in and tuck them where you'll look."],
      [SB, "Under stall nine. Behind the flat bell. You always look in the same places. It's sweet, honestly. Take one."]] },
    { id: 'ms_vesper', pri: 80, when: c => c.vesper && c.seen.includes('ms_job'), lines: [
      [SB, "I saw your dragon on the wall last night. Licking my salt, bold as anything."],
      [SB, "It looked at the Halls for a long time. Like it was counting the windows. I think it's waiting for you to be loud enough."],
      [SB, "Here. Wingbeats, or whatever it likes. Pick."]] },
    { pool: true, lines: [[SB, "Drains. Always the drains. Take one."]] },
    { pool: true, lines: [[SB, "Shh. Someone behind that shutter is reading. Pick, quietly."]] }
  ],
  meet_kesh: [
    { id: 'mk_1', pri: 100, when: c => true, lines: [
      [KS, '(something small and grey is sitting in the middle of the room, perfectly calm, surrounded by broken glaze.)'],
      [O, "Kesh? How did you get in here?"],
      [KS, '(it chirps, and shakes salt off its back. The salt glows where it lands. It wants Ode to take some.)']] },
    { id: 'mk_notice', pri: 90, when: c => c.seen.includes('mk_1'), lines: [
      [KS, '(Kesh is scratching at a Cantor notice on the wall, very seriously.)'],
      [KS, '(a strip of paper peels away. Underneath, in old teal paint: LIT.)'],
      [KS, '(it looks at Ode, then at the word, then back at Ode. Then it offers salt, as if that settles it.)']] },
    { id: 'mk_buds', pri: 95, when: c => c.horns, lines: [
      [KS, '(where its antlers were snapped off, two small buds of salt have started to grow back. They glow faintly.)'],
      [O, "They're coming back."],
      [KS, '(it headbutts Ode in the knee, gently, and does not explain.)']] },
    { id: 'mk_glaze', pri: 85, when: c => c.seen.includes('mk_notice') && c.here >= 3, lines: [
      [KS, '(Kesh has curled up next to a Stilled that did not break all the way. Just a hand, still glazed, on the floor.)'],
      [KS, '(it breathes on the hand. A hairline crack opens. Somewhere very far off, someone takes a breath.)'],
      [KS, '(then it trots over to Ode with salt on its nose.)']] },
    { pool: true, lines: [[KS, '(Kesh chirps, very pleased with itself, and offers Ode salt.)']] },
    { pool: true, lines: [[KS, '(Kesh sneezes. Salt everywhere. It looks proud of this.)']] }
  ],
  // scenes inside Halcyon. Ode, alone, the first time through the arch
  ode: [
    { id: 'o_first', pri: 100, when: c => c.runs === 0, lines: [
      [O, "The hum's louder in here. Like the whole city is holding one note."],
      [O, "Fine. I'll hum it wrong."]] },
    { pool: true, lines: [[O, 'Keep my lamp lit.']] },
    { pool: true, lines: [[O, 'Lamplight, carry me.']] },
    { pool: true, lines: [[O, 'Back in. Stay loud.']] }
  ],
  // Cantor Orsolo, at the north gate
  orsolo: [
    { id: 'k_meet', pri: 100, when: c => true, lines: [
      [K, "Ode. You've come all this way to wave a torch at a door."],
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
    { pool: true, lines: [[K, "There's a gentleman who'll fix your face."], [O, 'I like my face.']] },
    { pool: true, lines: [[K, 'Hush now.'], [O, 'No.']] },
    { pool: true, lines: [[K, 'Every crack you make, I will glaze over.'], [O, 'Try.']] }
  ],
  // Hollis, the First Cantor, at the top of the Spire
  hollis: [
    { id: 'h_robe', pri: 110, when: c => c.robe, lines: [
      [HL, "You're wearing Orsolo. It suits you better than it suited him."],
      [HL, 'Sit with me, Ode, and we will be seven again. You would be so good at it. You already know how it feels to win.'],
      [O, "I'm wearing it so I don't forget what you look like."],
      [HL, 'That is what I said.']] },
    { id: 'h_rules', pri: 105, when: c => c.ruleN >= 7, lines: [
      [HL, "Seven little rules. I taught you every one of them in your sleep. And here you are, keeping all seven."],
      [O, "Carrying them. Not keeping them."],
      [HL, 'They feel the same from up here.']] },
    { id: 'h_meet', pri: 100, when: c => true, lines: [
      [HL, 'Ode. You came the long way round. Everyone does.'],
      [O, 'Everyone you glazed, you mean.'],
      [HL, 'Do you know how loud it was, before? Every one of them screaming on the inside. I gave them a note to hold instead.'],
      [O, "Then let them scream. It's theirs."],
      [HL, 'I was a lampbearer once. I carried a torch up these stairs to burn this seat. Then I sat down in it, just for a moment.'],
      [O, "I'm not you."],
      [HL, 'Not yet.']] },
    { id: 'h_again', pri: 90, when: c => c.ends >= 1, lines: [
      [HL, 'Again. The note mended itself, Ode. It always does. Did you think one sound would be enough?'],
      [O, 'No. I think it has to be every day.']] },
    { pool: true, lines: [[HL, 'If you hear anyone, it is only me.'], [O, "Then I'll be right there."]] },
    { pool: true, lines: [[HL, 'Nothing wrong with you.'], [O, 'Everything wrong with you.']] },
    { pool: true, lines: [[HL, 'Be still.'], [O, 'No.']] },
    { pool: true, lines: [[HL, 'Come home.'], [O, "I've got one. It's loud."]] }
  ]
};

export function pickTalk(who, c, seen) {
  const L = TALK[who]; if (!L) return null;
  const story = L.filter(t => !t.pool && !seen.includes(t.id) && t.when(c)).sort((a, b) => b.pri - a.pri);
  if (story.length) return story[0];
  const pool = L.filter(t => t.pool); return pool[Math.floor(Math.random() * pool.length)];
}
export function hasNew(who, c, seen) { return TALK[who].some(t => !t.pool && !seen.includes(t.id) && t.when(c)); }
