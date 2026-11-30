'use strict';
/* SECOND CHANCE - thinking out loud. Stand still somewhere that matters to Dez and he says something about it, once a
   night: wry, or not. The places are his life before: the Lethe, where his father drank; the alley; the ferry; the
   people who knew him when he wore a suit. Read together, the lines tell what the case will later prove: eleven years
   ago Dez Calloway was the sharpest young prosecutor in the city, building a case against the people who trade in
   signatures, until a deal with his forged signature on it ended him. Built with each area (W.loadArea calls
   SC.thoughts); each line is kept once per night in the night's own flags. */
(function () {
  const W = SC.world, U = SC.ui, pl = SC.player;
  const ST = () => SC.story, F = () => (ST() && ST().flags ? ST().flags() : {});
  const night = () => (SC.prologue && SC.prologue.on ? 'pro' : ST() && ST().night ? ST().night() : 'fri');
  /* [area, id, x, z, radius, { night: line }] ('pro' is the afternoon before; 'any' for every night not listed) */
  const SPOTS = [
    ['block', 'lethe', -12.0, 16.6, 2.6, {
      pro: 'The Lethe. Dad\'s stool is third from the end. Twenty years of Fridays. The leather still has the shape of him.',
      fri: 'Third stool from the end. He used to say a man should drink where people know his name. Everybody here knew his name. Nobody here stopped him.',
      tue: 'Otis kept Dad\'s glass on the shelf for a year after. Never said a word about it. I thought it was sentiment. Now I wonder what it was.' }],
    ['block', 'okafor', -30.0, 15.2, 2.4, {
      pro: 'Ruth Okafor hemmed my first court suit. Charged me a dollar and told me to stand up straight in front of the judge. I did. For a while.',
      fri: 'Ruth hemmed my court suits. Every one of them. She never asked why I stopped needing them.',
      tue: 'Somebody leaves flowers on Ruth\'s step. I hope she can see them. I hope she knows they\'re not from me, because I never think of it.' }],
    ['block', 'alley', 0.4, 17.6, 2.4, {
      pro: 'Halloran Alley. A dead end. Every courier in this city knows: you don\'t take it at night.',
      tue: 'I still can\'t walk past it without counting. One. Two. Three.' }],
    ['block', 'barrier', -37.0, 14.4, 2.6, {
      pro: 'ROAD CLOSED. I used to know who to call to get a road opened in this city. I used to be who they called.',
      any: 'Road closed. They closed it the year I stopped being somebody who could open it.' }],
    ['block', 'ferry', 40.0, 12.0, 3.0, {
      pro: 'The last ferry went out in thirty-eight. Dad took us on it the week before. Josie threw her hat in the river to see if it would float. It did. She cried anyway.',
      fri: 'Josie\'s hat floated all the way to the bend. She said that meant it got away. I was twelve. I believed her.',
      tue: 'Walter Ames took that last ferry out. I wonder if he ever saw a little girl\'s hat go by.' }],
    ['block', 'wharf', 25.0, -3.0, 3.2, {
      fri: 'Long Night Holdings. I knew that name once. It was on a file I wasn\'t allowed to finish.',
      tue: 'I had a file on the Long Night, eleven years ago. Three hundred pages. Somebody else finished it. In a fire.' }],
    ['canal', 'stall', -14.2, 8.6, 2.4, {
      sat: 'Nell\'s coffee has put more men in the ground than the river. I\'d drink it out of a boot.',
      sun: 'Nell was the only one who came to the hearing. Sat at the back with a thermos. She didn\'t say a word. She didn\'t have to.',
      mon: 'She asked me once why I never went back to the law. I told her I liked the hours. She let me have that. She always lets me have that.',
      thu: 'Nell\'s coffee on the night of a trial. Eleven years, and it still tastes like the morning of a verdict.',
      wed: 'Tonight I went back to the law. The law hadn\'t missed me. Nell had kept my coffee warm for eleven years anyway.' }],
    ['canal', 'steps', -1.2, -13.2, 2.6, {
      sat: 'I put a Long Night deacon on the stand once. He smiled the whole way through, like a man who knew how it ends. Two weeks later I was the one under oath.',
      sun: 'They signed my name to a deal I never saw. Page nine, bottom right. My handwriting, better than I write it. That\'s how you know it\'s a professional.' }],
    ['canal', 'bridge', -26.0, 9.0, 2.6, {
      sat: 'I learned to read a contract on this bridge. Dad\'s loan papers, by streetlamp, when I was fourteen. The trouble\'s always on page nine.',
      mon: 'Every contract has a page nine. The one where they tell you what you\'ve already lost.',
      thu: 'Josie kept her copy of page nine eleven years and never once unfolded it. Dad would have read it on this bridge the night she got it. Dad read everything, except the signs.',
      wed: 'Dad read his loans on this bridge. Tonight my sister\'s waiting on it. Nothing good has ever been said on this bridge. Maybe tonight\'s the night.' }],
    ['canal', 'owl', -31.0, 13.6, 2.4, {
      sat: 'I ate here the night I passed the bar. Dot gave me pie on the house. Said lawyers need fattening up before the world eats them.',
      sun: 'Dot still calls me counsellor. Nobody else does. Nobody else is allowed to.' }],
    ['court', 'clock', 0, -6.6, 2.6, {
      wed: 'Abernethy says the clock stopped on a Friday night eleven years ago, and the county never found the money to fix it. I know which Friday. I know which minute.' }],
    ['court', 'benches', 8.6, 0.6, 2.4, {
      wed: 'I used to tell witnesses on these benches that the truth was simple. It is. It\'s just never cheap, and somebody else always pays for it.' }],
    ['court', 'cage', -6.6, -12.0, 2.4, {
      wed: 'My first year, they kept me in this cage, indexing. I thought it was a punishment. It was the best education I ever had: everything in a city ends up in a drawer.' }],
    ['court', 'door', 0, 6.4, 2.2, {
      wed: 'The last time I walked out of that door, two reporters followed me to the corner and asked if I had anything to say. I didn\'t. I\'ve had eleven years to think of something. Still nothing.' }],
    ['canal', 'westwall', -37.4, 12.4, 2.6, {
      mon: 'There was never anything here but brick. I know. I used to walk Josie home this way, the year I was somebody.' }]
  ];
  SC.thoughts = function (area) {
    if (!ST() || !ST().flags) return;
    const here = SPOTS.filter(s => s[0] === area); if (!here.length) return;
    let at = null, still = 0;
    W.dyn.push((t, dt) => {
      if (!pl.control || U.blocking() || (SC.combat && SC.combat.active) || SC.state !== 'play') { still = 0; return; }
      const n = night(), s = here.find(q => SC.dist2(pl.pos.x, pl.pos.z, q[2], q[3]) < q[4] && pl.pos.y < 2);
      if (!s) { at = null; still = 0; return; }
      const line = s[5][n] || (n !== 'pro' ? s[5].any : null), key = 'th_' + s[1] + '_' + n;
      if (!line || F()[key]) return;
      if (at !== s) { at = s; still = 0; }
      still = Math.hypot(pl.vel.x, pl.vel.z) < 0.6 ? still + dt : Math.max(0, still - dt);
      if (still > 2.2) { F()[key] = 1; if (ST().saveNow) ST().saveNow(); still = 0; U.bark(line, Math.min(7, 2.4 + line.length * 0.045), null, 'dez'); }
    });
  };

  /* ---------- his mouth: a line after a fight he wins, and one when it goes badly. Not every time; a man needs breath ---------- */
  const WON = ['I used to settle things with a motion to dismiss. This is faster. Less paperwork.',
    'They\'ll feel that in the morning. I won\'t. Perks of the condition.',
    'Somewhere my old law professor is weeping into his casebook.',
    'I\'d say they had it coming. I\'m a recovering lawyer: I\'d also bill for saying it.',
    'That\'s the trouble with hired help. Nobody reads the fine print on the job.',
    'Objection sustained.',
    'Eleven years carrying envelopes. Turns out I was carrying something else, too.',
    'Nell would say I enjoyed that. Nell would be right, and I\'d deny it.'];
  const HURT = ['Note to self: dead isn\'t the same as unbreakable.',
    'I\'ve had worse. I\'ve been cross-examined by Judge Pell.',
    'Ow. Professionally speaking: ow.',
    'That\'s going to leave a mark. On somebody. Hopefully them.'];
  let was = false, hurtSaid = false, lastWon = -999, clock = 0, wonBag = [], hurtBag = [];
  const draw = (bag, src) => { if (!bag.length) bag.push(...src.map((x, i) => i).sort(() => Math.random() - 0.5)); return src[bag.pop()]; };
  SC.mouth = function (dt) {
    clock += dt; const fight = !!(SC.combat && SC.combat.active);
    if (fight && !was) hurtSaid = false;
    if (fight && !hurtSaid && pl.hp < pl.maxHp() * 0.35 && pl.state !== 'dead') { hurtSaid = true; if (Math.random() < 0.7) U.bark(draw(hurtBag, HURT), 3.2, null, 'dez'); }
    if (!fight && was && pl.state !== 'dead' && clock - lastWon > 75 && !U.blocking()) { lastWon = clock; SC.after ? SC.after(0.9, () => { if (!U.blocking()) U.bark(draw(wonBag, WON), 3.6, null, 'dez'); }) : null; }
    was = fight;
  };
  if (SC.on) SC.on('init', () => {});
})();
