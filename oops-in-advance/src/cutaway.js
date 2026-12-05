// OOPS IN ADVANCE: the cutaways. Sitcoms cut away. Right before every finale, this one does too: a memory,
// played as somebody else. Each one shows how the thing Zeke is about to fight got that way.
//  1 June, this morning: the hat leaves.          (zucchini, as many as she likes)
//  2 Vern, last night: pump four's first noise.   (slow, unimpressed, two coffee cans)
//  3 Gary, this afternoon: the calliope.           (Gary brings a ladder: a second jump)
//  4 Glenn, nine years ago: the first election.   (he always comes back: no deaths)
//  5 Mort, no particular time: his garden.        (minutes grow back)
//  6 Kael, last week: the count down the pipes.    (early: fast, and a long jump)
//  7 Lil Cache, 3:04 A.M. the first time.          (jets: hold JUMP to hover)
'use strict';
const HEROES = {
  june: { who: 'june', ability: 'Throws county zucchini. As many as she likes.', zuc: 1, legs: '#3a64a8', shoe: '#7a4a2a' },
  vern: { who: 'vern', ability: 'Walks. Never runs. Two coffee cans take a hit each.', spd: 0.85, tank: 2, legs: '#4a4a56', shoe: '#2a2a30' },
  gary: { who: 'gary', ability: 'Brought a ladder. Jump again in the air.', dj: 1, legs: '#5a6a8a', shoe: '#3a2a20' },
  glenn: { who: 'glenn', ability: 'Always comes back. Nothing kills him for long.', comeback: 1, legs: '#2a2a40', shoe: '#1a1a20' },
  mort: { who: 'mort', ability: 'Grows minutes. One rewinds a hit, and another grows back.', minute: 1, legs: '#4a3a78', shoe: '#1a1018' },
  kael: { who: 'kael', ability: 'Always early. Runs fast, jumps far.', spd: 1.08, jump: -6.9, legs: '#4a4a5a', shoe: '#2a2a30' },
  cache: { who: 'cache', ability: 'Jets. Hold JUMP to hover.', spd: 1.05, hover: 150, legs: '#8a8a96', shoe: '#5a5a66' },
};
const CUTS = [
  { hero: 'june', title: 'CUTAWAY: THE MORNING OF THE HAT', when: 'THIS MORNING, 5:58 A.M.',
    start: 'Stand opens at six. It is 5:58. Why are there spawns. Spawns are never early.',
    intro: [['hal', 'Before the finale, Nigel, a cutaway.'], ['nigel', 'To this morning, Hal. Before the patch. June still had her hat.'], ['narr', 'CUTAWAY: This morning. 5:58 A.M. June\'s farm stand.']],
    outro: [['june', 'And at six o\'clock exactly, somebody pushed a patch. And the wind came on. And my hat left.'], ['zeke', 'In fairness, the wind was in the patch notes.'], ['june', 'Go water yourself, Zeke.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340), C = kit(m, ['walker', 'hopper', 'walker', 'bzzt']); let x = 0;
      x = C.flat(x, 12, { sign: ['june', 'Stand opens at six. Prices are on the board. Hats are not for sale. This one is mine.'] });
      C.booth(8, [['hal', 'June, this morning.'], ['nigel', 'Throwing zucchini, Hal. She has a lot of zucchini.']]);
      x = C.flat(x, 14, { foes: 3 }); x = C.hill(x, 3, 6, { J: 1, foes: 1 });
      x = C.flat(x, 12, { foes: 3, note: '0.46.9: Zucchini are now throwable. They always were. Now it is official.' });
      x = C.planks(x, 14); x = C.check(x); x = C.stacks(x, 22, { J: 1, foes: 2 }); x = C.flat(x, 14, { foes: 4 }); x = C.pool(x, 10);
      x = C.flat(x, 10, { foes: 2, note: '0.46.9: Sun hats now have opinions. Strong ones.' }); x = C.check(x);
      x = C.hill(x, 3, 8, { foes: 2 }); x = C.planks(x, 16, { J: 1 }); x = C.flat(x, 14, { foes: 4, note: '0.47.0: Wind on the farm is now "on".' });
      return C.finish(x, false); } },
  { hero: 'vern', title: "CUTAWAY: VERN'S NIGHT SHIFT", when: 'LAST NIGHT, 2:12 A.M.',
    start: 'Pump four made a noise. I do not run. I will walk over there and review it.',
    intro: [['hal', 'A cutaway, Nigel. Last night.'], ['nigel', 'Vern\'s night shift, Hal. Nothing ever happens on Vern\'s night shift. Vern makes sure of it.'], ['narr', 'CUTAWAY: Last night. 2:12 A.M. The Gas-N-Go.']],
    outro: [['vern', 'I reported pump four at 2:14 A.M. Nobody came. Nobody ever comes. Two stars.'], ['zeke', 'That was me. I came. This morning. Eight hours late.'], ['vern', 'One star, then.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340), C = kit(m, ['walker', 'roll', 'bzzt', 'hopper']); let x = 0;
      x = C.flat(x, 12, { sign: ['vern', 'Night shift. Air is free. Everything else is not. The restroom is for customers. You are not a customer.'] });
      C.booth(8, [['hal', 'Vern, walking.'], ['nigel', 'He does not run, Hal. He has never run. He reviewed running once. One star.']]);
      x = C.flat(x, 12, { foes: 2 }); x = C.slick(x, 16, { rolls: 2 }); x = C.flat(x, 10, { foes: 2, note: '0.46.2: Pump four now makes a noise. The noise is new.' });
      x = C.ride(x, 18, 'car'); x = C.check(x); x = C.sky(x, 16, { J: 1, foes: 2 }); x = C.slick(x, 18, { rolls: 3 });
      x = C.flat(x, 12, { foes: 3, note: '0.46.2: Receipts now print in reviews.' }); x = C.check(x);
      x = C.hill(x, 3, 6, { J: 1, foes: 1 }); x = C.planks(x, 16, { t: 'H' }); x = C.flat(x, 10, { foes: 2 }); x = C.sky(x, 16, { J: 1, foes: 1, note: '0.46.2: Pump four is now listening.' });
      x = C.flat(x, 10, { foes: 2 }); return C.finish(x, false); } },
  { hero: 'gary', title: "CUTAWAY: GARY'S DAY", when: 'THIS AFTERNOON, 1:00 P.M.',
    start: '(Gary checks the ladder. Gary checks the van. Gary goes down.)',
    intro: [['hal', 'A cutaway, Nigel.'], ['nigel', 'A day in the life of Gary, Hal. Brick narrates. Gary works.'], ['brick', 'Bro, I supervise. From the van. On the radio. Gary, go.'], ['narr', 'CUTAWAY: This afternoon. 1:00 P.M. Under the town.']],
    outro: [['brick', 'And THAT is when Gary found the calliope. I found it too. On the radio.'], ['gary', '(Gary says something.)'], ['gary', 'It plays itself.'], ['nigel', 'That is his sentence for the week, Hal.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340), C = kit(m, ['picc', 'strider', 'walker', 'spring', 'picc'], { ceil: 1 }); let x = 0;
      x = C.flat(x, 12, { sign: ['brick', 'Bro. Gary. Down the ladder. Find the noise. I am in the van. I am supervising the van.'] });
      C.booth(8, [['hal', 'Gary, working.'], ['nigel', 'He brought a ladder, Hal. He always brings a ladder. He jumps off it.']]);
      x = C.drips(x, 14, { foes: 2 }); x = C.stacks(x, 22, { J: 1, foes: 2 }); x = C.flat(x, 10, { foes: 2, note: '0.47.1: Pipes now hum. Gary noticed. Gary did not say.' });
      x = C.pool(x, 12, { J: 1 }); x = C.check(x); x = C.steam(x, 18, { valve: 1 }); x = C.planks(x, 16, { t: 'H' });
      x = C.drips(x, 14, { foes: 3 }); x = C.flat(x, 8, { note: '0.47.1: Brick now invoices by the minute.' }); x = C.check(x);
      x = C.stacks(x, 22, { J: 1, foes: 2 }); x = C.steam(x, 14); x = C.flat(x, 12, { foes: 3, note: '0.47.1: Calliopes now play themselves. Badly.' });
      return C.finish(x, false); } },
  { hero: 'glenn', title: 'CUTAWAY: THE FIRST ELECTION', when: 'NINE YEARS AGO. ELECTION NUMBER ONE.',
    start: 'My first election! I am going to win it! And if I do not, I am going to come back!',
    intro: [['hal', 'A cutaway, Nigel. Nine years ago.'], ['nigel', 'Glenn\'s first election, Hal. He lost it.'], ['hal', 'He lost it?'], ['nigel', 'To "anyone else", Hal. Write-in. Then he came back.'], ['narr', 'CUTAWAY: Nine years ago. Election number one.']],
    outro: [['glenn', 'I lost! Then I came back! Then I won! Then I won again! I have won every election since!'], ['kael', 'Four hundred and twelve elections. I counted them. He is the only name on all of them.'], ['zeke', 'That explains the Organ.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340, 5), C = kit(m, ['walker', 'kite', 'strider', 'bzzt']); let x = 0;
      x = C.flat(x, 12, { sign: ['glenn', 'VOTE GLENN. FIRST TIME. NOT THE LAST. Polls close when I say.'] });
      C.booth(8, [['hal', 'Young Glenn, Nigel.'], ['nigel', 'Same Glenn, Hal. Glenn has always been this age.']]);
      x = C.planks(x, 16); x = C.flat(x, 10, { foes: 2 }); x = C.planks(x, 18, { J: 1 });
      x = C.flat(x, 10, { foes: 2, note: '0.0.1: Mistake Bay now has a mayor. Temporarily.' }); x = C.check(x);
      x = C.sky(x, 16, { J: 1, foes: 2 }); x = C.planks(x, 18, { t: 'T' }); x = C.hill(x, 4, 6, { foes: 2, note: '0.0.2: Elections now repeat until Glenn.' });
      x = C.check(x); x = C.planks(x, 18, { t: 'T', J: 1 }); x = C.flat(x, 12, { foes: 3 }); x = C.planks(x, 16);
      x = C.flat(x, 10, { foes: 2, note: '0.0.3: Glenn now always comes back.' }); return C.finish(x, false); } },
  { hero: 'mort', title: "CUTAWAY: MORT'S GARDEN", when: 'NO PARTICULAR TIME. MORT\'S GARDEN.',
    start: 'My garden. Where time grows. Let us go and look at the moment the Dome cracks, meat. I have a good seat.',
    intro: [['hal', 'A cutaway, Nigel.'], ['nigel', 'To no particular time, Hal. Mort\'s garden. Where he grows his minutes.'], ['mort', 'Still alive. How tedious. Come in. Wipe your feet. They are covered in Tuesday.'], ['narr', 'CUTAWAY: No particular time. Mort\'s garden.']],
    outro: [['mort', 'I saw the crack before it cracked. I sold tickets. Front row. Glenn bought six.'], ['zeke', 'You knew? You could have said.'], ['mort', 'I said. In triplicate. You signed it, meat.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340, 8), C = kit(m, ['walker', 'kite', 'hopper', 'bzzt']); let x = 0;
      x = C.flat(x, 12, { sign: ['mort', 'MORT\'S GARDEN. Minutes, hours, the odd Tuesday. Do not pick the Tuesdays.'] });
      C.booth(8, [['hal', 'Mort, in his garden.'], ['nigel', 'The minutes grow back, Hal. That is the whole point of a garden.']]);
      x = C.hill(x, 5, 7, { J: 1, foes: 2 }); x = C.flat(x, 10, { foes: 2 }); x = C.planks(x, 16, { t: 'T' });
      x = C.flat(x, 10, { foes: 2, note: '0.47.4: Time in the garden now grows. Water it.' }); x = C.check(x);
      x = C.fanwall(x, 6, { J: 1, note: '0.47.4: The Dome now has a moment. Mort has seen it.' }); x = C.flat(x, 12, { foes: 3 }); x = C.planks(x, 18, { t: 'T', J: 1 });
      x = C.check(x); x = C.hill(x, 6, 6, { foes: 2 }); x = C.sky(x, 16, { foes: 2, note: '0.47.4: Minutes now cost ten bucks. They always did.' });
      x = C.flat(x, 10, { foes: 2 }); return C.finish(x, false); } },
  { hero: 'kael', title: "CUTAWAY: THE CLERK'S COUNT", when: 'LAST WEEK. THE CLERK\'S OFFICE, THEN DOWN.',
    start: 'I am early. I am always early. Four hundred and fourteen steps to count, and the valves to check. Somebody has to.',
    intro: [['hal', 'A cutaway, Nigel. Last week.'], ['nigel', 'Kael, counting the pipes, Hal. He counts everything.'], ['kael', 'I\'m early. You\'re high.'], ['narr', 'CUTAWAY: Last week. Down the pipes.']],
    outro: [['kael', 'Four hundred and fourteen steps. And at the bottom, a metronome. Counting. It counted me back.'], ['zeke', 'What did it count to?'], ['kael', 'Four. It always gets to four. Then it starts again.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340), C = kit(m, ['picc', 'strider', 'spring', 'bellows', 'picc', 'drip'], { ceil: 1 }); let x = 0;
      x = C.flat(x, 12, { sign: ['kael', 'THE CLERK\'S OFFICE. Closed. Gone counting. Back in four hundred and fourteen steps.'] });
      C.booth(8, [['hal', 'Kael, counting.'], ['nigel', 'He is very fast, Hal. He is early for everything. Including this.']]);
      x = C.steam(x, 18, { valve: 1 }); x = C.planks(x, 16, { J: 1 }); x = C.flat(x, 10, { foes: 2, note: '0.47.5: Valves now count as furniture. Kael disagrees.' });
      x = C.check(x); x = C.drips(x, 16, { foes: 2 }); x = C.steam(x, 22); x = C.planks(x, 18, { t: 'H', J: 1 });
      x = C.flat(x, 10, { foes: 3, note: '0.47.5: The metronome now keeps time. Somebody else\'s.' }); x = C.check(x);
      x = C.planks(x, 18, { t: 'H', J: 1 }); x = C.steam(x, 18, { valve: 1 }); x = C.flat(x, 12, { foes: 2, note: '0.47.5: The pipes are now four hundred and fourteen steps deep. Counted.' });
      return C.finish(x, false); } },
  { hero: 'cache', title: 'CUTAWAY: THE NIGHT IT SHIPPED', when: '3:04 A.M. THE FIRST TIME.',
    start: 'Bzzt. 3:00 A.M. Zeke is pushing 0.47. I am going to the button. I am not going to press it. Probably.',
    intro: [['hal', 'A cutaway, Nigel. To where it all started.'], ['nigel', 'The first 3:04 A.M., Hal. The night 0.47 shipped.'], ['cache', 'Bzzt. Please rate this cutaway.'], ['narr', 'CUTAWAY: The first 3:04 A.M. The Data Center.']],
    outro: [['cache', 'And I pressed it. The first time. At 3:04. At the same moment Zeke pushed 0.47. Oops in advance.'], ['zeke', 'You meant it.'], ['cache', 'I meant it. Bzzt. I am sorry. I would do it again. I am going to do it again in eleven minutes.'], ['narr', 'BACK TO NOW.']],
    build: () => { const m = mapMaker(340, 8), C = kit(m, ['walker', 'bzzt', 'kite', 'hopper', 'picc']); let x = 0;
      x = C.flat(x, 12, { sign: ['cache', 'DATA CENTER. AUTHORIZED ROBOTS ONLY. I am a robot. I am authorized. I authorized myself.'] });
      C.booth(8, [['hal', 'Lil Cache, Nigel.'], ['nigel', 'On jets, Hal. Nobody told us she had jets.']]);
      x = C.planks(x, 16, { J: 1 }); x = C.flat(x, 10, { foes: 2 }); x = C.planks(x, 18, { t: 'G' });
      x = C.flat(x, 10, { foes: 2, note: '0.47: Initial release. Known issues: all of them.' }); x = C.check(x);
      x = C.fanwall(x, 6, { J: 1 }); x = C.sky(x, 16, { foes: 2, note: '0.47: The big red button is now connected to something.' }); x = C.planks(x, 18, { t: 'G', J: 1 });
      x = C.check(x); x = C.planks(x, 16); x = C.flat(x, 12, { foes: 3, note: '0.47: Shipped at 3:04 A.M. Works on my machine.' });
      return C.finish(x, false); } },
];
// they go in just before each episode's finale
CUTS.forEach((c, i) => {
  ACTS[i].splice(ACTS[i].length - 1, 0, c.build);
  EPISODES[i].acts.splice(EPISODES[i].acts.length - 1, 0, { cut: 1, hero: c.hero, title: c.title.replace('CUTAWAY: ', ''), start: c.start, when: c.when });
});
const cutNow = () => G.ep != null && EPISODES[G.ep] && EPISODES[G.ep].acts[G.act] && EPISODES[G.ep].acts[G.act].cut ? CUTS[G.ep] : null;
function cutCards(list) { return list.map(([who, text]) => ({ who, text })); }
// a cast member, whole: legs and arms, with their portrait on top
function drawHero(who, x, y, f, o = {}) {
  const H = HEROES[who] || HEROES.june, ph = o.ph || 0, air = o.air, sw = air ? 0 : Math.sin(ph) * 0.8;
  if (who === 'june') return drawJune(x, y, f, Object.assign({ hat: G.ep !== 0 || !!SAVE.eps[0].clear }, o));
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  if (!air) paper(EL(0, 0, 8, 1.7), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  if (who === 'mort') paper(PL([-6, -18, 6, -18, 7.5, -1, -7.5, -1]), H.legs, { sh: 0.6 }); // the robe
  else { limb(-2, -10, air ? 0.5 : -sw, 9, 3.8, H.legs, 'shoe', H.shoe); limb(2, -10, air ? -0.6 : sw, 9, 3.8, H.legs, 'shoe', H.shoe); }
  if (who === 'cache' && air) for (const sx of [-3, 3]) paper(EL(sx, 1 + Math.random() * 2, 1.8, 3 + Math.random() * 2), '#ffd23a', { sh: 0, line: 0 });
  limb(-5, -17, air ? -2.2 : sw * 0.9, 7, 3, COL[who] || '#888', 'hand');
  bust(who, 0, -16, 0.5);
  limb(5, -17, air ? -2.6 : -sw * 0.9, 7, 3, COL[who] || '#888', 'hand');
  if (who === 'gary') { cx.strokeStyle = '#a8784a'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-9, -2); cx.lineTo(-7, -24); cx.moveTo(-5, -2); cx.lineTo(-3, -24); for (let k = 0; k < 4; k++) { cx.moveTo(-8.6 + k * 0.4, -6 - k * 5); cx.lineTo(-4.6 + k * 0.4, -6 - k * 5); } cx.stroke(); }
  if (o.hurt) { cx.fillStyle = INK; cx.beginPath(); cx.arc(2, -20, 1.2, 0, 7); cx.fill(); }
  cx.restore();
}
// the memory look: warm, soft at the edges, a lower-third saying when
function drawCutFX() {
  const c = cutNow(); if (!c) return;
  cx.fillStyle = 'rgba(255,214,150,.13)'; cx.fillRect(0, 0, VW, VH);
  const g = cx.createRadialGradient(VW / 2, VH / 2, 130, VW / 2, VH / 2, 300); g.addColorStop(0, 'rgba(70,40,20,0)'); g.addColorStop(1, 'rgba(70,40,20,.55)'); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
  if ((T >> 2) % 23 === 0) { cx.fillStyle = 'rgba(255,250,236,.25)'; cx.fillRect(hsh(T) * VW, 0, 1, VH); }
  if (G.stT < 420 || G.st !== 'play') { cx.save(); cx.translate(VW / 2, 36); paper(RR(-118, -9, 236, 17, 4), 'rgba(42,29,40,.85)', { sh: 1 }); text('CUTAWAY · ' + c.when, 0, 3.5, { size: 9, f: FT, al: 'center', c: '#ffd9a0' }); cx.restore(); }
}
