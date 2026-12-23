/**
 * Who there is to fight, and how each of them goes about it.
 *
 *   The Watch       in line: a shield that won't be hurried in front, a long arm behind it. Wait for the shield to strike.
 *   The Low Water   crowding, loud, one thing after another: hooks that rake twice and then grab, poles that go for the feet.
 *   The Menders     don't want to hurt anybody. They catch the blade and take it off her, and wait while she picks it up.
 *   Hired           two swings and a third if you're still there.
 *
 * And people with names, each with a way of their own and an answer to it. `stop`: they have the sense to give in while
 * they can still stand (a share of their turns). Nobody here is a child, and nobody frail is made to go on.
 */
const A = (name, clip, reach, arc, dmg, o = {}) => ({ name, clip, reach, arc, dmg, parry: true, ...o });
/** What anybody can do with one of these. */
const MOVES = {
  thrust: A('thrust', 'foeThrust', 2.45, 15, 1, { dash: 0.7, min: 1.4 }), chop: A('chop', 'foeChop', 2.3, 18, 1.5, { dash: 0.4, after: 0.45 }), sweep: A('sweep', 'foeSweep', 2.3, 85, 1, { dash: 0.2 }), butt: A('butt', 'foeButt', 1.5, 35, 0.75, { dash: 0.4 }),
  low: A('low', 'foeLow', 2.4, 85, 1, { parry: false, sure: true, low: true, down: true, dash: 0.2, after: 0.35 }), pthrust: A('pthrust', 'foeThrust', 2.75, 14, 1, { dash: 0.6, min: 1.5 }),
  over: A('over', 'foeOver', 1.75, 25, 1.25, { dash: 0.7, after: 0.3 }), swing: A('swing', 'foeSwing', 1.7, 75, 1, { dash: 0.6 }), back: A('back', 'foeBack', 1.7, 75, 1, { dash: 0.5, quick: 0.95 }),
  bash: A('bash', 'foeBash', 1.55, 40, 0.75, { dash: 1.0, push: 5 }), jab: A('jab', 'foeJab', 1.7, 25, 1, { dash: 0.6, after: 0.45 }),
  rake: A('rake', 'foeRake', 1.7, 70, 1, { dash: 0.7, next: 'rake2' }), rake2: A('rake2', 'foeRake2', 1.7, 70, 1, { dash: 0.6 }), grab: A('grab', 'foeReach', 1.75, 28, 0.5, { parry: false, sure: true, dash: 0.9, grab: true, after: 0.7, w: 0.7 }),
  maul: A('maul', 'foeMaul', 1.95, 25, 2, { parry: false, sure: true, dash: 0.5, down: true, slam: true, after: 0.5 }), side: A('side', 'foeSide', 1.95, 85, 1.5, { dash: 0.4 }),
  catch: A('catch', 'foeCatch', 1.9, 26, 0.25, { dash: 0.8, takes: true, after: 0.4 }), wswing: A('wswing', 'foeSide', 1.8, 75, 0.75, { dash: 0.4 }),
  lunge: A('lunge', 'foeLunge', 1.9, 13, 1, { dash: 1.0, min: 1.2 }), flick: A('flick', 'foeFlick', 1.7, 45, 0.5, { dash: 0.5 }),
  heave: A('heave', 'foeHeave', 1.85, 40, 1.5, { dash: 0.5, push: 5 }), gate: A('gate', 'foeGate', 1.5, 45, 1, { parry: false, sure: true, dash: 1.3, push: 7, after: 0.5 }), dazzle: A('dazzle', 'foeDazzle', 3.2, 40, 0, { parry: false, dazzle: true, w: 0.7 }),
};
const M = MOVES, pick = (...n) => n.map((k) => (typeof k === 'string' ? M[k] : { ...M[k[0]], ...k[1] }));
const chain = (from, next, o = {}) => ({ ...M[from], next, ...o });

export const KINDS = {
  /* ---- the Watch ---- */
  halberd: { side: 'watch', name: 'Watchman', role: 'soldier', stance: 'pole', arms: ['halberd'], hp: 15, speed: 1.5, dist: 2.9, guard: 0.6, cool: 0.95, weight: 0.9, attacks: pick('thrust', 'chop', 'sweep', 'butt'), moves: MOVES, cries: ['Stand where you are.', 'Back behind the line.', 'By the numbers, now.'] },
  shield: { side: 'watch', name: 'Shieldman', role: 'soldier', stance: 'shield', arms: ['watchshield', 'baton'], hp: 13, speed: 1.35, dist: 2.0, guard: 1, shield: true, wide: 70, cool: 1.0, weight: 0.6, attacks: pick('bash', 'jab'), moves: MOVES, cries: ['Hold the line.', 'Mind the paving.', 'You can’t get round me.'] },
  /* ---- the Low Water ---- */
  hook: { side: 'share', name: 'Docker', role: 'worker', low: true, stance: 'hook', arms: ['dockhook'], hp: 14, speed: 2.1, dist: 2.3, guard: 0.5, cool: 0.75, attacks: pick('rake', 'grab'), moves: MOVES, cries: ['Come here, you.', 'Mind the edge!', 'She’s quick. Go round.'] },
  pole: { side: 'share', name: 'Boatman', role: 'worker', low: true, stance: 'pole', arms: ['boatpole'], hp: 13, speed: 1.6, dist: 3.0, guard: 0.5, cool: 0.95, attacks: pick('pthrust', 'low', 'sweep'), moves: MOVES, cries: ['Feet!', 'Shove off.', 'Nobody goes above anybody.'] },
  /* ---- the Menders ---- */
  tongs: { side: 'mend', name: 'Mender', role: 'worker', mender: true, stance: 'tongs', arms: ['tongs'], hp: 14, speed: 1.6, dist: 2.2, guard: 0.6, cool: 0.9, attacks: pick('catch', 'catch', 'wswing'), moves: MOVES, cries: ['Give it here before you hurt someone.', 'Hold still.', 'I’ll have to mend that, you know.'] },
  wrench: { side: 'mend', name: 'Mender’s hand', role: 'worker', mender: true, stance: 'club', arms: ['wrench'], hp: 14, speed: 1.55, dist: 2.2, guard: 0.5, cool: 0.95, attacks: pick('wswing', ['over', { dmg: 0.75 }], 'back'), moves: MOVES, cries: ['Sorry.', 'I’m not enjoying this.', 'Put it down, love.'] },
  /* ---- paid ---- */
  cudgel: { side: 'none', name: 'Hired hand', role: 'worker', hired: true, stance: 'club', arms: ['cudgel'], hp: 13, speed: 1.75, dist: 2.2, guard: 0.5, cool: 0.85, attacks: [chain('swing', 'again'), M.over, M.back], moves: { ...MOVES, again: { ...M.back, name: 'again', dmg: 0.75 } }, cries: ['Nothing personal.', 'I’m paid by the hour.', 'Go home, miss.'] },

  /* ---- people with names ---- */
  /* By the numbers: one, two, and never a third until you've stopped looking for it. Ends your string for you if it's always the same one. */
  vesna: { duel: true, side: 'watch', name: 'Vesna Hask', stance: 'pole', arms: ['halberd'], hp: 36, speed: 1.75, dist: 2.7, guard: 0.68, cool: 0.8, weight: 0.8, stands: 3, counts: true, stop: 0.12, phases: [0.55], sayPhase: ['Good. Again, and properly.'],
    attacks: [chain('thrust', 'butt'), M.chop, { ...M.sweep, next: 'thrust2' }, { ...M.low, phase: 1 }, { ...M.lunge, clip: 'foeThrust', reach: 2.8, dash: 1.6, phase: 1, name: 'charge', after: 0.6, min: 2 }], moves: { ...MOVES, thrust2: { ...M.thrust, name: 'thrust2', quick: 0.75 } }, open: 'One. Two. Begin.', cries: ['One.', 'Two.', 'Your feet.', 'You finish the same way every time.'], ends: 'Enough. …That’s going in the report as a draw.', teach: 'count' },
  /* The lock-keeper: nothing moves them, and everything they do is on its way for a long time. Leave when the gate shuts. */
  marrow: { duel: true, side: 'share', name: 'Marrow Tench', stance: 'keep', arms: ['windlass'], hp: 36, speed: 1.2, dist: 2.1, guard: 0.45, cool: 1.0, weight: 0.3, armor: true, stands: 5, stop: 0.12, phases: [0.5], sayPhase: ['Tide’s turning.'],
    attacks: [chain('heave', 'over2'), M.gate, { ...M.maul, name: 'drop', sure: true, dmg: 1.75, phase: 1 }, { ...M.side, name: 'sluice', phase: 1 }], moves: { ...MOVES, over2: { ...M.over, name: 'over2', reach: 1.95, quick: 1.25, after: 0.6 } }, open: 'Mind the edge.', cries: ['Mind the edge.', 'No hurry.', 'It’ll come to you.'], ends: 'That’ll do. My mother would’ve had you in the water.', teach: 'lean' },
  /* An assessor, with a brass-tipped rule. Very exact, very quick, one hand behind his back, and stops while he is still tidy. */
  casimir: { duel: true, side: 'watch', name: 'Casimir Vantreuil', stance: 'fence', arms: ['rule'], hp: 27, speed: 2.0, dist: 2.35, guard: 0.72, cool: 0.7, stands: 2, stop: 0.35, attacks: [chain('flick', 'lunge2'), M.lunge, chain('flick', 'flick2')], moves: { ...MOVES, lunge2: { ...M.lunge, name: 'lunge2', quick: 0.7, after: 0.4 }, flick2: { ...M.flick, name: 'flick2', next: 'lunge2' } }, open: 'If we must. To the first good reason.', cries: ['Noted.', 'Out by an inch.', 'One keeps a record.'], ends: 'I believe that settles it. You have cost me a cuff.' },
  /* The night watch: a lamp where you didn't expect one, and then the baton. Look away, or keep your guard up through it. */
  rosamund: { duel: true, side: 'watch', name: 'Rosamund Sallow', stance: 'shield', arms: ['lamp', 'baton'], hp: 28, speed: 1.9, dist: 2.3, guard: 0.55, cool: 0.8, stands: 3, stop: 0.2, attacks: [{ ...M.dazzle, next: 'jab2' }, chain('swing', 'back'), M.jab], moves: { ...MOVES, jab2: { ...M.jab, name: 'jab2', quick: 0.8 } }, open: 'I’d sooner have walked you home.', cries: ['Mind your eyes.', 'Quietly, please.', 'People are asleep.'], ends: 'All right. All right. I never saw you.' },
  /* Brann tells you it's coming. It's a very big hammer. */
  brann: { duel: true, side: 'mend', name: 'Brann Okafor-Hale', stance: 'maul', arms: ['maul'], hp: 32, speed: 1.1, dist: 2.3, guard: 0.3, cool: 1.1, weight: 0.4, armor: true, stands: 5, stop: 0.25, attacks: pick('maul', 'side'), moves: MOVES, open: 'I’ll say when it’s coming. That’s only manners.', cries: ['Mind.', 'Here it comes.', 'Left of you.'], ends: 'I’m sitting down. That’s not losing, that’s sitting down.', teach: 'second' },
  /* The founder: burnt hands, long tongs, and no wind to spare for it. */
  osric: { duel: true, side: 'share', name: 'Osric Thole', stance: 'tongs', arms: ['tongs'], hp: 28, speed: 1.15, dist: 2.2, guard: 0.45, cool: 1.1, weight: 0.45, armor: true, stands: 4, stop: 0.45, attacks: [M.catch, { ...M.wswing, dmg: 1 }, { ...M.maul, dmg: 1.25, name: 'pour', slow: 1.1 }], moves: MOVES, open: 'I’ve a pour in ten minutes. Be quick.', cries: ['Hot behind!', 'Hah.', 'Where’d you go?'], ends: 'No, no. I’m winded. You have it. My ladle’s getting cold.' },
  /* A stallholder with an awning pole and a great deal to say. Half of it is feints. */
  perrin: { duel: true, side: 'none', name: 'Perrin Fallow', stance: 'pole', arms: ['awningpole'], hp: 23, speed: 1.7, dist: 2.9, guard: 0.5, cool: 0.8, stands: 2, stop: 0.4, attacks: [{ ...M.sweep, name: 'flourish', dmg: 0.5, next: 'pthrust' }, M.pthrust, { ...M.butt, name: 'feint', harmless: true, next: 'sweep' }], moves: MOVES, open: 'Friend, friend. There’s a price for everything, and this is the demonstration.', cries: ['Observe!', 'One careful owner!', 'And behind you — no? Worth a try.'], ends: 'Sold! Sold. You drive a terrible bargain.' },
};
/** What the story calls them: a name for a mix. n: how many when it doesn't say. */
export const MIXES = {
  watch: (n) => ['shield', 'halberd', 'halberd', 'shield'].slice(0, n).map((k, i) => (n === 1 ? 'halberd' : k)), share: (n) => ['hook', 'pole', 'hook', 'cudgel'].slice(0, n), low: (n) => MIXES.share(n), mend: (n) => ['tongs', 'wrench', 'tongs'].slice(0, n), hired: (n) => Array(n).fill('cudgel'),
  grey: (n, level) => (n > 1 ? [['door', 'toller'], ['patient', 'echo', 'door'], ['door', 'patient', 'toller', 'echo']][Math.min(2, n - 2)].slice(0, n) : [['door', 'toller', 'echo'][Math.min(2, level - 1)]]),
};
/** For people the roster has no style for: whatever suits their trade. */
export const styleFor = (c) => ({ soldier: 'halberd', worker: 'wrench', merchant: 'perrin', aristocrat: 'casimir', scholar: 'tongs' }[c.arch] || null);

/** What she can be taught. by: who; how: the words on the page; line: what they say about it. Kept from one life to the next. */
export const TECHNIQUES = {
  count: { name: 'Vesna’s count', by: 'vesna', how: 'Turn a blow aside, then strike at once: a long thrust that nobody is ready for.', line: '“One, they swing. Two, it’s gone past you. Everybody forgets there’s a three.”' },
  lean: { name: 'Lean on it', by: 'marrow', how: 'Strike while guarding: your shoulder goes in behind the blade, and opens shields.', line: '“You don’t push a gate. You stand where it’ll be and you lean.”' },
  second: { name: 'The second turn', by: 'brann', how: 'Keep a wound strike held past the first ring. The second goes twice round, and further.', line: '“Everyone stops at the first click. There’s always another turn in it.”' },
  catch: { name: 'Fen’s grip', by: 'fen', how: 'The Menders can no longer take the blade out of your hands.', line: '“Thumb under. Under. There. Now I couldn’t get it off you with a horse.”' },
  gaff: { name: 'The long step', by: 'nettle', how: 'After a step to the side, a strike goes for their hands: they lose a beat, and you don’t.', line: '“Don’t go away from it, sweetheart. Go past it.”' },
  hush: { name: 'Standing with it', by: 'corra', how: 'The Stillness holds you half as long, and you hear it coming a little sooner.', line: '“You don’t fight it off. You let it think you’ve stopped, and then you haven’t.”' },
};
