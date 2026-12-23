// ---------------------------------------------------------------- Tender's voice in play
// She talks to herself while she works: fast, dry, hardest on herself, physics in kitchen words (the Lore Bible's voice
// for her). These are reactions to what the player actually does, not scripted lines: one at a time, never over
// somebody else, never twice in a row, and never the same line twice in a session until the pool runs out.
// And when something breaks her, she stops. After Quill falls she says nothing unprompted until the chapter's over.
const VOICE = { last: -99, used: {}, kills: [], wasLow: false, idleSaid: false, gap: 16 };
const BARKS = {
  hit: ['Ow. Noted.', 'That one I felt in a tooth I don\'t have any more.', 'Fine. My fault. I was standing where he was hitting.', 'Twenty-one years and I still lead with my face.', 'He hits like a door. I should know. I\'ve been hit by doors.',
    'That\'ll be a colour tomorrow.', 'Good hit. I\'d clap, but the arm\'s stopped.', 'I was using that shoulder.', 'Yes. I felt that. Well done.', 'Note to self: duck. Second note: sooner.'],
  low: ['I\'ve had worse. I was younger when I had worse.', 'Bleeding is just the body filing a complaint.', 'Ribs are a suggestion at this point.', 'If I sit down now I won\'t get up. So. Not sitting down.',
    'I can hear my own pulse. It\'s got a lot to say.', 'Everything hurts in alphabetical order.', 'Still up. Don\'t ask my knees how.', 'Hands. They\'re still there. Good. Use them.'],
  recover: ['Still here. The paperwork would have been awful.', 'Breathing again. I\'d missed it.', 'There. Mostly the right shape again.',
    'There\'s the air again. I\'d started to take it personally.', 'Better. Not good. Better.', 'Legs are back. They want it known they didn\'t enjoy that.'],
  combo: ['Three in a breath. I\'m not proud. I\'m a bit proud.', 'That\'s the Vaults in me. We don\'t waste a swing.', 'It\'s only arithmetic. Mass, hurry, and somebody standing in the wrong place.', 'Ledger will say I was showing off. Ledger will be right.',
    'They came at me in a queue. Very considerate.', 'That was quicker than thinking. Most of my good ideas are.', 'Somebody should teach them to spread out. Not me. Not now.'],
  last: ['Just you, then. You can still walk away. Nobody ever does.', 'One left. He knows it. I can see him doing the sum.', 'Last one. Put the bar down. ...No? No.',
    'You could just sit down. I\'d respect it.', 'One of you, one of me. I\'m tired, so let\'s be quick.', 'He\'s looking for the way out. I\'d let him. He won\'t take it.'],
  bonk: ['The wall was there the whole time. I checked afterwards.', 'That was the floor. The floor and I have history.', 'Graceful. Somebody tell the posters.',
    'That came out of nowhere. It\'s been there for years.', 'I meant to do that. I didn\'t. I\'d like to have meant to.'],
  vault: ['Twenty-one years of drills and it still feels like showing off.', 'Over, not round. Round is for people with time.',
    'One day I\'ll go round things. Not today.', 'Knees up. My knees have asked me not to say that.'],
  runknee: ['Mass times hurry. Dad would have approved of the maths.', 'He saw it coming. That\'s different from doing something about it.',
    'That isn\'t a technique. That\'s just being late for something.', 'I ran out of floor, and he was at the end of it.'],
  throw: ['Borrowed his momentum. He wasn\'t using it properly.', 'Everything\'s a lever if you\'re rude enough.',
    'He looked like he wanted to be over there.', 'People are only heavy if you lift them. So don\'t lift.', 'All that leaning forward. Somebody was going to use it.'],
  wall: ['The wall did that. I only made the introductions.', 'Steel doesn\'t get tired. I let it do the work.',
    'That wall\'s had a long day, and I\'ve just made it longer.', 'That dent\'s going to outlive both of us.', 'Everybody stops eventually. Walls just help.'],
  idle: ['Standing still. My mother would say I\'m finally thinking.', 'Listen to her. A ship this size is never quiet. She ticks.', 'I could stand here all day. That\'s how I know I shouldn\'t.',
    'If I stand here long enough, somebody will give me a form.', 'I check my line. I haven\'t moved. I check it anyway.', 'Quiet. I\'m bad at quiet. I keep listening for what\'s wrong with it.'],
  harbor: ['This planet has a grudge and all the time in the world.', 'One point one g. Even my thoughts are heavier down here.', 'Three hundred years, and it still smells like something that doesn\'t want us.',
    'The grit gets into everything. I found some in my tea. The tea was in orbit.', 'You can\'t see the sun from here. You just get told it\'s up.', 'Nothing\'s ever grown here. It hasn\'t stopped the place having opinions.'],
};
function bark(k, chance = 1) {
  if (!BARKS[k] || G.phase !== 'play' || inAGame() && !G.bout || G.cut || G.barkQuiet || Math.random() > chance) return false;
  if (G.t - VOICE.last < VOICE.gap || queue.length || (typeof capCur !== 'undefined' && capCur)) return false;
  const pool = BARKS[k], used = VOICE.used[k] || (VOICE.used[k] = []); if (used.length >= pool.length) used.length = 0;
  const left = pool.filter((_, i) => !used.includes(i)), line = left[(Math.random() * left.length) | 0]; used.push(pool.indexOf(line));
  VOICE.last = G.t; say(line); return true;
}
// called when one of them goes down: a run of three, or the last one standing
function voiceKill() { const t = G.t; VOICE.kills = VOICE.kills.filter(x => t - x < 6); VOICE.kills.push(t);
  if (VOICE.kills.length >= 3) { VOICE.kills.length = 0; after(() => bark('combo'), 900); return; }
  const left = enemies.filter(e => e.alive && !e.fled).length; if (left === 1 && G.enc && !G.enc.done && enemies.length >= 3) after(() => bark('last', .7), 700); }
// called every frame: getting her breath back, standing about, the planet
function voiceTick() { const p = player; if (G.phase !== 'play') return;
  if (p.hp < 30 && p.state !== 'down') { if (!VOICE.wasLow) { VOICE.wasLow = true; after(() => bark('low'), 1200); } }
  else if (VOICE.wasLow && p.hp > 62) { VOICE.wasLow = false; bark('recover'); }
  if (typeof MANNER !== 'undefined' && MANNER.still > 40 && !VOICE.idleSaid && !TG && (!G.enc || G.enc.done)) { VOICE.idleSaid = bark(HB && Math.random() < .5 ? 'harbor' : 'idle'); }
}
