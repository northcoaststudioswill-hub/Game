// ---------------------------------------------------------------- Tender's skills: learned from the story, not ground out
// Each comes from something she lived through, and unlocks when that part of the story is done (a card and a line from
// her the first time). They're listed in the pause menu's move list. No points, no grinding.
const SKILLS = [
  { k: 'count', name: 'Check the line', got: () => !!(SAVE.drops || {}).midwatch || !!SAVE.mwDone || !!(SAVE.countLog || []).some(c => /Midwatch/.test(c.m)), how: 'After a fight, her father\'s check (hands, clip, breath) steadies her: a little health back for each one she put down.',
    line: 'Sixty-one on the far side of a door. Since then, when a fight ends, I check my line like he did. It holds me together. Mostly.' },
  { k: 'rigger', name: 'Rigger\'s back', got: () => !!(SAVE.drops || {}).harbor, how: 'Carries 20 kg more on a drop.', line: 'Seam side. Bend the knees. Noor will never know she taught me anything.' },
  { k: 'air', name: 'Reading the air', got: () => !!(SAVE.drops || {}).terra, how: 'Filters last longer outside; a spare fills a third further.', line: 'Station Six taught me what the air on this planet wants. Mostly it wants my filter.' },
  { k: 'shield', name: 'Shield-breaker', got: () => !!(SAVE.drops || {}).outpost, how: 'Blows that hit a warden\'s shield still land at half strength.', line: 'Wardens hold a line. Lines are just walls that think. I know what to do with walls.' },
  { k: 'eye', name: 'An archivist\'s eye', got: () => (SAVE.lessons || 0) >= 3, how: 'Relics and data cores glint from across a site.', line: 'Miriam says the record is everywhere if you know how to look. I\'m starting to.' },
  { k: 'nothing', name: 'Nothing left to lose', got: () => !!SAVE.landing, how: 'Below 30% health, she hits a quarter harder.', line: 'They took the last person on this planet who believed me. Come on, then.' },
  { k: 'ghost', name: 'A dead woman\'s luck', got: () => !!SAVE.reportedKilled, how: 'Her dodge leaves her untouchable for longer.', line: 'I\'m officially dead. It\'s very freeing. Things keep missing me.' },
];
const skillHas = k => { const s = SKILLS.find(x => x.k === k); return !!(s && s.got()); };
// the first time a skill is there: a card and her line
setTimeout(() => { const fresh = SKILLS.filter(s => s.got() && !(SAVE.skillsSeen || {})[s.k]); // (deferred: this file loads before the game's timers exist)
  if (fresh.length) after(() => { for (const s of fresh) { SAVE.skillsSeen = { ...(SAVE.skillsSeen || {}), [s.k]: 1 }; hint(`Tender learned: ${s.name} · ${s.how}`, 6); say(s.line); } saveGame(); }, 9000); }, 0);
// Check the line: when an encounter clears, a little health back for each one she put down
function skillAfterFight(killed) { if (skillHas('count') && killed > 0 && player.hp > 0) { player.hp = Math.min(100, player.hp + Math.min(24, killed * 4)); } }
