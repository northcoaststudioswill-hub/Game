// OOPS IN ADVANCE: the couch. The show is steered by the people watching it, so the game is too:
//  - COUCH CALLS: twice an episode the couch votes on what happens next. Each answer changes the next act
//    (low gravity, double pate, the lights out, a cooler, Mort's minute, fast forward).
//  - MORT'S WHEEL OF FORTUNE: before the chase, Mort spins for you. Twenty pate, or on credit.
//  - VOLT GOES LIVE: during the runs and chases, Volt streams it. Eleven viewers, then banned. Every time.
//  - THE OVERNIGHTS: at the end of an episode, the ratings. The best share is kept on the episode card.
'use strict';
const MODS = {
  floaty: { name: 'LOW GRAVITY', about: 'Zeke jumps higher and falls slower.', col: '#9ad8ff' },
  sale: { name: 'DOUBLE PATE', about: 'Every pate counts twice.', col: '#ffd23a' },
  dark: { name: 'GO DARK', about: 'The lights go out. Every pate counts three times.', col: '#3a2a48' },
  cool: { name: "GARY'S COOLER", about: 'Two cans orbit Zeke. Each one takes a hit for him.', col: '#58a8e8' },
  minute: { name: "MORT'S MINUTE", about: 'One hit rewinds instead of killing him. Ten bucks.', col: '#6a58a8' },
  fast: { name: 'FAST FORWARD', about: 'The runs run faster. Every pate counts twice.', col: '#ff7ad8' },
};
// per episode, two calls: [act it comes before, the question, option A, option B]. An option: [label, mod, fallout lines]
const COUCH = [
  [[2, 'Zeke wants to push 0.47.1 before the next scene. The couch decides.',
    ['SHIP IT', 'floaty', [['zeke', 'Shipped it.'], ['patch', '0.47.1: Gravity on the farm is now a suggestion.'], ['june', 'My tomatoes are floating, Zeke.']]],
    ['TEST IT FIRST', 'cool', [['zeke', 'Testing it.'], ['gary', '(Gary tests it. Gary hands Zeke two cans. Gary says nothing.)'], ['nigel', 'He tested something, Hal. On camera.']]]],
   [4, 'June has had a day. The couch decides what she does about it.',
    ['JUNE HAS HAD ENOUGH', 'sale', [['june', 'Everything is half off. Out of spite.'], ['vern', 'That is my business model. One star.']]],
    ["BEEF'S DAY", 'minute', [['beef', "Woof. (TRANSLATION: 'Today is about me. Mort owes me a favour. I am cashing it in for you.')"], ['mort', 'One minute, meat. The dog paid.']]]]],
  [[2, 'Pump four is making a noise. The couch decides who looks at it.',
    ['VERN LOOKS AT IT', 'sale', [['vern', 'It is making money, is what it is doing. Everything is two for one. Do not ask why.'], ['hal', 'Vern is having a sale, Nigel.'], ['nigel', 'Vern has never had a sale, Hal. Something is very wrong.']]],
    ['ZEKE LOOKS AT IT', 'floaty', [['zeke', 'I looked at it. I may have pushed something.'], ['patch', '0.47.2: The Gas-N-Go is now 30% less heavy.']]]],
   [4, 'Trish is in the Yukon. The couch decides what she does next.',
    ["DON'T MAKE ME TURN THIS AROUND", 'fast', [['trish', 'I AM TURNING THIS AROUND.'], ['zeke', 'She turned it around. Everything is going faster now. I do not know how that works.']]],
    ['CALL DIANE', 'cool', [['trish', 'Diane. DIANE. Pick up. ...She sent cans. Diane always sends cans.'], ['nigel', 'Nobody has ever seen Diane, Hal.'], ['hal', 'But the cans are real.']]]]],
  [[2, 'The main line is backing up. The couch decides who goes in.',
    ['GARY GOES IN', 'cool', [['brick', 'Gary. In.'], ['gary', '(Gary goes in. Gary comes out. Gary hands Zeke two cans. Gary goes back in.)']]],
    ['GO DARK', 'dark', [['brick', 'Bro, cut the lights. The sewer is scarier in the dark. Better for the show.'], ['hal', 'They have gone dark, Nigel.'], ['nigel', 'The pate glows down there, Hal. Triple the pate.']]]],
   [4, 'Brick has a business idea. The couch decides if he does it.',
    ["BRICK'S LINES", 'sale', [['brick', 'Bro, I am taking bets on the sewer. Double or nothing on every pate.'], ['mort', 'He took my line. I respect it.']]],
    ['SEE ONE, SEND ONE', 'minute', [['brick', 'I saw one. I am sending you.'], ['mort', 'Brick bought you a minute, meat. On credit. His credit is bad.']]]]],
  [[2, 'Glenn wants a recount before the next scene. The couch decides.',
    ['RECOUNT', 'floaty', [['glenn', 'Recount! Recount everything! Count gravity!'], ['kael', 'I recounted gravity. There is less of it. Do not ask me how.']]],
    ['NEXT QUESTION', 'fast', [['glenn', 'Next question.'], ['hal', 'He has skipped to the next question, Nigel.'], ['nigel', 'He has skipped to the next scene, Hal. We are going faster now.']]]],
   [4, 'The town hall has a power problem. The couch decides.',
    ['GO DARK', 'dark', [['kael', 'I turned the lights off. It is the only way to count the votes Glenn does not want counted.'], ['nigel', 'It is very dark, Hal.'], ['hal', 'The pate is worth more in the dark, Nigel. Everyone knows that.']]],
    ['THE TRIBUNAL', 'cool', [['glenn', 'The H.O.A. Tribunal will now hear the case of Zeke versus the stairs.'], ['gary', '(Gary is the jury. Gary hands down two cans.)']]]]],
  [[2, 'The Dome is creaking. The couch decides what the Mayor says.',
    ['TEMPORARILY', 'floaty', [['glenn', 'The Dome is fine. Temporarily.'], ['todd', 'Gravity has been temporarily suspended. I wrote it down.']]],
    ['NO COMMENT', 'sale', [['glenn', 'No comment. Two for one on all comments.'], ['vern', 'He is undercutting me. Two stars.']]]],
   [4, 'Officer Todd wants to write Zeke a ticket. The couch decides.',
    ['LET HIM', 'minute', [['todd', 'One ticket. For running. On the rim. Pay it to Mort.'], ['mort', 'Paid. You have a minute, meat.']]],
    ['RUN', 'fast', [['todd', 'He is running. I am writing that down.'], ['zeke', 'I am running faster than his pen. Barely.']]]]],
  [[2, 'Something is humming. The couch decides what to do about it.',
    ['GO DARK', 'dark', [['kael', 'Lights off. You hear the hum better. I counted the hums. There are more in the dark.'], ['nigel', 'He is navigating by humming, Hal.']]],
    ['HUM BACK', 'floaty', [['zeke', 'Hmmmmm.'], ['patch', '0.47.5: Humming back at the pipes now makes you lighter.'], ['kael', 'It worked. I did not count on that.']]]],
   [4, 'Kael says somebody has to fix the valves. The couch decides who.',
    ['KAEL DOES IT', 'cool', [['kael', 'Somebody has to fix the valves. Fine. Me. Take these. I counted them. Two.']]],
    ['NOBODY DOES IT', 'fast', [['kael', 'Nobody fixed the valves. Everything is under pressure now. Everything is faster.'], ['hal', 'Nobody fixed the valves, Nigel.'], ['nigel', 'That is a Mistake Bay tradition, Hal.']]]]],
  [[2, '2:59 A.M. Zeke has one patch left in him. The couch decides.',
    ['SHIP IT', 'floaty', [['zeke', 'Shipped it.'], ['cache', 'Bzzt. You shipped gravity. Please rate this response.'], ['patch', '0.48.9: Zeke now weighs what he feels like.']]],
    ['WORKS ON MY MACHINE', 'sale', [['zeke', 'It works on my machine.'], ['cache', 'Bzzt. It works on my machine also. My machine doubles pate. Oops in advance.']]]],
   [4, 'Lil Cache wants to press the button early. The couch decides.',
    ['PRESS IT', 'fast', [['cache', 'Bzzt. Pressed. Everything is faster now. Including me.'], ['mort', 'Three minutes early. I love it. I hate it. I love it.']]],
    ['DO NOT PRESS IT', 'minute', [['cache', 'Bzzt. I did not press it. It is very hard. I am shaking.'], ['mort', 'Self-control. I am rewarding it with a minute. Do not get used to it.']]]]],
];
const modNow = () => (G.mods && G.mods[G.act]) || null;
const modIs = m => modNow() === m;
const pateMul = () => ({ sale: 2, dark: 3, fast: 2 })[modNow()] || 1;
function couchDue() { const c = (COUCH[G.ep] || []).find(q => q[0] === G.act); return c && !(G.mods && G.act in G.mods) ? c : null; }
function wheelDue() { return G.act === 5 && G.ep < COUCH.length && !G.seen.wheel && nActs(G.ep) > 6; }
// the act card's "go": the couch first, then Mort, then the act
function actGo() {
  { const sc = sceneDue(); if (sc) { G.seen['scene' + G.act] = 1; runCards(sc.slice(), actGo); return; } }
  const cut = cutNow();
  if (cut && !G.seen['cut' + G.ep]) { G.seen['cut' + G.ep] = 1; runCards(cutCards(cut.intro), () => { startPlay(); applyPerk(); }); return; }
  const c = couchDue();
  if (c) { G.couch = { q: c, sel: 0, t: 0, picked: -1 }; G.st = 'couch'; G.stT = 0; sfx.ring(); say('hal', 'The couch is voting, Nigel.'); return; }
  if (wheelDue()) { G.seen.wheel = 1; G.wheel = { a: Math.random() * 6.28, v: 0, st: 'ask', t: 0, res: -1 }; G.st = 'wheel'; G.stT = 0; sfx.ring(); return; }
  startPlay(); applyPerk();
}
function applyPerk() { // what a call gives Zeke at the top of an act
  const p = G.p; if (!p || !G.perk) return;
  if (G.perk === 'cool') p.cool = Math.max(p.cool, 2);
  if (G.perk === 'minute') p.min = 1;
  G.perk = null;
}
function upCouch() {
  const C = G.couch; C.t++;
  if (C.picked < 0) {
    if (hit.left || hit.up) { C.sel = 0; sfx.select(); } if (hit.right || hit.down) { C.sel = 1; sfx.select(); }
    if (TAP) { C.sel = TAP.x < VW / 2 ? 0 : 1; }
    if ((hit.jump || hit.tap) && C.t > 20) { C.picked = C.sel; C.t = 0; sfx.stamp(); laugh(); }
    else if (C.t > 60 * 15) { C.picked = Math.random() < 0.5 ? 0 : 1; C.sel = C.picked; C.t = 0; C.auto = 1; sfx.stamp(); boo(); }
    return;
  }
  if (C.t < 50) return;
  const opt = C.q[2 + C.picked]; G.mods = G.mods || {}; G.mods[G.act] = opt[1];
  if (opt[1] === 'cool' || opt[1] === 'minute') G.perk = opt[1];
  const lines = (C.auto ? [['nigel', 'Nobody touched the remote, Hal. The couch picked for them.']] : []).concat(opt[2]).map(([who, text]) => ({ who, text }));
  runCards(lines, () => { if (wheelDue()) { actGo(); return; } startPlay(); applyPerk(); if (modNow()) word(MODS[modNow()].name, VW / 2, 90, '#ffd23a'); });
}
function drawCouchSofa(y) { // the couch, from behind, with its heads
  paper(RR(70, y, 340, 46, 18), '#7a48c8', { sh: 3 }); paper(RR(60, y - 8, 40, 60, 14), '#6a38b8', { sh: 2 }); paper(RR(380, y - 8, 40, 60, 14), '#6a38b8', { sh: 2 });
  // the back of four heads: ears, a neck, a different haircut each, and they all lean toward the card you're on
  const C = G.couch, lean = C ? (C.picked >= 0 ? C.picked : C.sel) * 2 - 1 : 0;
  [['#3a2a28', 'spike', '#e8b890'], ['#e2b85a', 'mop', '#f4d0a8'], ['#8a5a32', 'bun', '#c8865a'], ['#2a1d28', 'cap', '#8a5a3a']].forEach(([c, hair, skin], i) => {
    const x = 140 + i * 66 + lean * 3, b = Math.abs(Math.sin(T * 0.15 + i)) * (C && C.picked >= 0 ? 4 : 1), hy = y - 6 - b;
    paper(RR(x - 7, hy + 8, 14, 12, 3), skin, { sh: 0, line: 0.8 }); // neck
    paper(CI(x - 16 + lean * 2, hy + 2, 4.5), skin, { sh: 0, line: 0.8 }); paper(CI(x + 16 + lean * 2, hy + 2, 4.5), skin, { sh: 0, line: 0.8 }); // ears
    paper(CI(x, hy, 17), c, { sh: 1.5 });
    if (hair === 'spike') paper(() => { cx.beginPath(); cx.moveTo(x - 12, hy - 10); cx.lineTo(x - 8, hy - 22); cx.lineTo(x - 2, hy - 14); cx.lineTo(x + 3, hy - 24); cx.lineTo(x + 7, hy - 13); cx.lineTo(x + 13, hy - 19); cx.lineTo(x + 13, hy - 8); cx.closePath(); }, c, { sh: 0 });
    else if (hair === 'mop') { paper(EL(x, hy - 12, 15, 8), shade(c, -0.12), { sh: 0, line: 0.8 }); cx.strokeStyle = '#2a1d28'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(x - 17, hy - 1); cx.lineTo(x - 22, hy - 2); cx.moveTo(x + 17, hy - 1); cx.lineTo(x + 22, hy - 2); cx.stroke(); } // the arms of his glasses
    else if (hair === 'bun') paper(CI(x + 2, hy - 18, 7), shade(c, 0.1), { sh: 0, line: 0.8 });
    else { paper(RR(x - 17, hy - 14, 34, 10, 5), '#c84a3a', { sh: 0, line: 0.8 }); paper(RR(x - 5, hy - 6, 10, 4, 2), '#e2b85a', { sh: 0, line: 0.6 }); } // a cap on backwards
  });
}
function drawCouch() {
  const C = G.couch, q = C.q;
  if (G.L.run && G.run) drawRun(true); else drawWorld();
  cx.fillStyle = 'rgba(20,12,24,.62)'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(VW / 2, 26); cx.rotate(-0.02); paper(RR(-110, -14, 220, 28, 6), '#c83838', { sh: 3 }); text('THE COUCH DECIDES', 0, 6, { size: 17, f: FT, al: 'center', c: '#fff' }); cx.restore();
  wrap(q[1], 400, 12).forEach((l, i) => text(l, VW / 2, 58 + i * 14, { size: 12, al: 'center', c: '#fff6e0', out: 2.5 }));
  for (let k = 0; k < 2; k++) {
    const o = q[2 + k], m = MODS[o[1]], x = k ? VW / 2 + 12 : VW / 2 - 202, sel = C.sel === k, lost = C.picked >= 0 && C.picked !== k;
    cx.save(); cx.globalAlpha = lost ? 0.35 : 1; const nar = TOUCH && INPUT === 'touch' && !PORTRAIT; // sideways on a phone: smaller, between the pad and the buttons
    if (nar) { cx.translate(VW / 2 + (k ? 84 : -84), 138); cx.scale(0.84, 0.84); } else cx.translate(x + 95, 140); if (sel) cx.scale(1.04, 1.04); cx.rotate(k ? 0.02 : -0.02);
    paper(RR(-95, -50, 190, 100, 9), sel ? '#fffaf0' : '#f0e6d4', { sh: sel ? 4 : 2, line: sel ? 2.4 : 1 });
    text(k ? 'B' : 'A', -80, -30, { size: 18, f: FT, c: '#c83838' });
    wrap(o[0], 150, 15, FT).forEach((l, i) => text(l, 8, -30 + i * 16, { size: 15, f: FT, al: 'center', c: INK }));
    paper(RR(-80, 6, 160, 18, 5), m.col, { sh: 1 }); text(m.name, 0, 19, { size: 11, f: FT, al: 'center', c: o[1] === 'dark' ? '#fff' : INK });
    wrap(m.about, 170, 9.5).forEach((l, i) => text(l, 0, 36 + i * 11, { size: 9.5, al: 'center', c: '#6a5a64' }));
    if (C.picked === k) { cx.rotate(-0.15); paper(RR(-50, -70, 100, 26, 5), '#ff5050', { sh: 3 }); text('VOTED!', 0, -52, { size: 16, f: FT, al: 'center', c: '#fff' }); }
    cx.restore();
  }
  drawCouchSofa(228);
  if (C.picked < 0) {
    const left = Math.max(0, 15 - Math.floor(C.t / 60));
    paper(RR(VW / 2 - 15, 186, 30, 20, 6), left <= 5 ? '#ff5050' : '#fffaf0', { sh: 2 }); text(String(left), VW / 2, 201, { size: 14, f: FT, al: 'center', c: left <= 5 ? '#fff' : INK });
    if (!ctlOn()) ptext(glyphMode() === 'touch' ? 'tap a side to vote' : '{lr} choose  ·  {jump} vote', VW / 2, 264, { size: 10, al: 'center', c: '#fff6e0' });
  }
}
// ---------- Mort's Wheel of Fortune ----------
const WHEEL = [
  ['+1 LIFE', '#7ad86a', () => { G.lives++; sfx.oneup(); }, 'One more life. I had a spare. Do not ask whose.'],
  ['TAXED', '#c83838', () => { G.pate = Math.max(0, G.pate - 20); sfx.wrong(); }, 'Twenty pate. To me. That is the tax. I am the tax.'],
  ["MORT'S MINUTE", '#6a58a8', () => { G.perk = 'minute'; sfx.power(); }, 'One minute. If you die in it, you do not. Ten bucks.'],
  ['+30 PATE', '#ffd23a', () => { addPate(30); sfx.pate(); }, 'Thirty pate. June will want to know where you got it. Lie.'],
  ['TWO CANS', '#58a8e8', () => { G.perk = 'cool'; sfx.power(); }, "Two of Gary's cans. Gary does not know. Gary will know."],
  ['NOTHING. YET.', '#6a5a64', () => { sfx.wrong(); }, 'Nothing. Yet. The wheel remembers. The wheel is petty.'],
  ['+2 LIVES', '#ff7ad8', () => { G.lives += 2; sfx.oneup(); }, 'Two lives. That never happens. Somebody is going to pay for that. You.'],
  ['SOUL CONTRACT', '#2a1d28', () => { G.lives++; G.perk = 'minute'; sfx.oneup(); }, 'Sign here, meat. A life and a minute. I keep the soul. You were not using it.'],
];
function upWheel() {
  const W = G.wheel; W.t++;
  if (W.st === 'ask') {
    if ((hit.jump || hit.tap) && W.t > 30) { W.paid = G.pate >= 20; if (W.paid) G.pate -= 20; W.v = 0.42 + Math.random() * 0.12; W.st = 'spin'; W.t = 0; sfx.rim(); }
    else if (hit.back && W.t > 30) { say('mort', 'Coward. I respect it.'); startPlay(); applyPerk(); }
    return;
  }
  if (W.st === 'spin') {
    W.a += W.v; W.v *= (hit.jump || hit.tap) ? 0.94 : 0.985; if (Math.floor(W.a / (Math.PI / 4)) !== Math.floor((W.a - W.v) / (Math.PI / 4))) sfx.blip();
    if (W.v < 0.003) { const n = WHEEL.length, top = ((-Math.PI / 2 - W.a) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2); W.res = Math.floor(top / (Math.PI * 2 / n)) % n; WHEEL[W.res][2](); W.st = 'done'; W.t = 0; confetti(VW / 2, 120, 12); }
    return;
  }
  if (W.st === 'done' && W.t > 40 && (hit.jump || hit.tap || hit.start)) { startPlay(); applyPerk(); say('mort', WHEEL[W.res][3]); if (!W.paid) say('mort', 'And you owe me twenty pate. I will find you. I always find you.'); }
}
function drawWheel() {
  const W = G.wheel, n = WHEEL.length, R = 82, cx0 = 150, cy0 = 150;
  if (G.L.run && G.run) drawRun(true); else drawWorld();
  cx.fillStyle = 'rgba(16,10,22,.72)'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(VW / 2, 24); cx.rotate(-0.02); paper(RR(-150, -14, 300, 28, 6), '#6a58a8', { sh: 3 }); text("MORT'S WHEEL OF FORTUNE", 0, 6, { size: 16, f: FT, al: 'center', c: '#fff' }); cx.restore();
  cx.save(); cx.translate(cx0, cy0); cx.rotate(W.a);
  for (let i = 0; i < n; i++) {
    const a0 = i * Math.PI * 2 / n; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R, a0, a0 + Math.PI * 2 / n); cx.closePath(); cx.fillStyle = WHEEL[i][1]; cx.fill(); cx.strokeStyle = INK; cx.lineWidth = 1.5; cx.stroke();
    cx.save(); const la = a0 + Math.PI / n, up = Math.cos(W.a + la) >= 0; cx.rotate(up ? la : la + Math.PI); text(WHEEL[i][0], up ? R - 6 : -(R - 6), 3, { size: 7.5, f: FT, al: up ? 'right' : 'left', c: WHEEL[i][1] === '#ffd23a' || WHEEL[i][1] === '#7ad86a' ? INK : '#fff' }); cx.restore();
  }
  paper(CI(0, 0, 14), '#fffaf0', { sh: 2 }); cx.restore();
  paper(PL([cx0 - 8, cy0 - R - 14, cx0 + 8, cy0 - R - 14, cx0, cy0 - R + 4]), '#ff5050', { sh: 2 });
  paper(RR(250, 70, 210, 150, 8), '#fffaf0', { sh: 3 });
  cx.save(); cx.beginPath(); cx.arc(280, 100, 20, 0, 7); cx.fillStyle = COL.mort; cx.fill(); cx.clip(); bust('mort', 280, 118, 0.9); cx.restore();
  text(NAME.mort, 308, 96, { size: 10, f: FT, c: '#6a5a64' });
  const msg = W.st === 'ask' ? (G.pate >= 20 ? 'Spin the wheel, meat. Twenty pate. You have it. I can smell it.' : 'Spin the wheel, meat. Twenty pate. You do not have it. On credit, then. I love credit.')
    : W.st === 'spin' ? 'Round and round. Like time. Like you, in a minute.' : WHEEL[W.res][3];
  wrap(msg, 190, 11).forEach((l, i) => text(l, 260, 132 + i * 13, { size: 11 }));
  if (W.st === 'done') { cx.save(); cx.translate(355, 192); cx.rotate(-0.04); paper(RR(-80, -13, 160, 26, 6), WHEEL[W.res][1], { sh: 3 }); text(WHEEL[W.res][0], 0, 6, { size: 15, f: FT, al: 'center', c: WHEEL[W.res][1] === '#ffd23a' || WHEEL[W.res][1] === '#7ad86a' ? INK : '#fff' }); cx.restore(); }
  const help = W.st === 'ask' ? '{jump} spin  ·  {back} walk away' : W.st === 'spin' ? 'hold {jump} to slow it' : '{jump} on with the show';
  if (ctlOn()) {} else if (glyphMode() === 'touch') text(W.st === 'ask' ? 'tap to spin' : W.st === 'spin' ? 'tap to slow it' : 'tap to go on', VW / 2, 262, { size: 10, al: 'center', c: '#fff6e0' });
  else ptext(help, VW / 2, 262, { size: 10, al: 'center', c: '#fff6e0' });
  text(`pate ${G.pate}  ·  lives ${G.lives}`, 355, 214, { size: 10, al: 'center', c: '#6a5a64' });
}
// ---------- the lights out ----------
function drawDark(sx, sy) {
  if (!modIs('dark')) return;
  const g = cx.createRadialGradient(sx, sy, 40, sx, sy, 150); g.addColorStop(0, 'rgba(8,4,14,0)'); g.addColorStop(1, 'rgba(8,4,14,.9)');
  cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
}
// ---------- Volt, live ----------
const VOLT_IDLE = ['first', 'is this live', 'volt say hi to my mom', 'where is beef going', 'why is he running', 'who is gerald', 'ratio', 'this is scripted', 'volt walk for once', 'is the dog ok', '4 hundred unread lol', 'chat is this real'];
const VOLT_HEAR = [[/SMASH|CRUNCH|KRAK/, ['W', 'crate andy', 'free pate', 'SMASH', 'he hates crates']], [/BZZT/, ['LMAOOO', 'he did not see that', 'cache did that', 'BZZT']], [/POW|BONK|WHACK/, ['violence', 'W', 'get him', 'bonk']],
  [/ZOOM/, ['SPEED', 'he is cooking', 'zoom zoom']], [/BOING/, ['boing', 'BOING', 'sproing']], [/EVERY CRATE/, ['NO WAY', 'GOAT', 'clip it', 'CLIP IT']], [/FILED|PRINTED|STAMPED|SECURED|LOGGED|SAVED/, ['checkpoint W', 'saved lol', 'todd would be proud']]];
const VOLT_USERS = ['gas_n_glow', 'brickfan99', 'notdiane', 'juneshat', 'gerald_irl', 'temporarily', 'kyron_strains', 'ratchetreport'];
function voltHear(s) {
  if (G.st !== 'run' || !G.volt) return;
  for (const [re, says] of VOLT_HEAR) if (re.test(s)) { voltSay(pick(says)); voltView(1); return; }
}
function voltSay(s) { const V = G.volt; if (!V || V.ban) return; V.chat.push([pick(VOLT_USERS), s]); if (V.chat.length > 3) V.chat.shift(); }
function voltView(n) { const V = G.volt; if (!V || V.ban) return; V.v = Math.max(1, V.v + n); if (V.v >= 11) { V.ban = 300; V.chat = [['volt', 'ELEVEN. ELEVEN VIEWERS. WE ARE SO BACK']]; } }
function upVolt() {
  if (!G.volt) G.volt = { v: 2, chat: [], ban: 0 };
  const V = G.volt;
  if (V.ban) { if (--V.ban === 0) { V.v = 2; V.chat = [['volt', 'ok we are back. new account. do not say anything']]; } return; }
  if (T % 200 === 0) { voltSay(pick(VOLT_IDLE)); if (Math.random() < 0.5) voltView(Math.random() < 0.7 ? 1 : -1); }
}
function voltDied() { if (G.volt && !G.volt.ban) { voltSay(pick(['L', "he's cooked", 'rip', 'F', 'skill issue', 'L + ratio'])); voltView(-2); } }
function drawVolt() {
  const V = G.volt; if (!V || G.hint) return;
  const x = VW - 124, y = 46, w = 120, h = V.ban ? 58 : 19 + V.chat.length * 11;
  paper(RR(x, y, w, h, 6), 'rgba(20,12,24,.82)', { sh: 1.5, line: 1 });
  cx.fillStyle = V.ban ? '#8a7a84' : (T >> 4) % 2 ? '#ff3030' : '#a02020'; cx.beginPath(); cx.arc(x + 9, y + 9, 3.5, 0, 7); cx.fill();
  text(V.ban ? 'VOLT · BANNED' : 'VOLT LIVE', x + 16, y + 12.5, { size: 9.5, f: FT, c: COL.volt });
  if (!V.ban) text(`${V.v} watching`, x + w - 6, y + 12.5, { size: 8, al: 'right', c: '#fff6e0' });
  if (V.ban) text("reason: 'the dog'", x + 8, y + 50, { size: 8, c: '#ff7a7a' });
  V.chat.forEach(([u, s], i) => { const yy = y + 25 + i * 11; text(u + ':', x + 6, yy, { size: 7.5, f: FT, c: u === 'volt' ? COL.volt : '#9ad8ff' }); text(s.length > 26 ? s.slice(0, 25) + '…' : s, x + 8 + u.length * 4.4, yy, { size: 7.5, c: '#fffaf0' }); });
}
// ---------- the overnights ----------
function epShare() {
  const t = TOTALS[G.ep], pp = t.pate ? G.pateGot / t.pate : 0;
  return Math.max(0.4, Math.min(9.9, Math.round((1.4 + pp * 3.6 + G.Jtot * 0.4 + G.notesTot * 0.3 + (G.savFound ? 0.6 : 0) - G.deaths * 0.15) * 10) / 10));
}
function ratingsCard() {
  const s = epShare(), sv = SAVE.eps[G.ep], best = Math.max(sv.share || 0, s); sv.share = best; writeSave();
  const verdict = s >= 6 ? "RENEWED FOR NINE MORE. THE NETWORK IS 'CAUTIOUSLY HYSTERICAL'." : s >= 4 ? 'RENEWED. THE NETWORK SENT A FRUIT BASKET. IT IS ONE APPLE.' : s >= 2.5 ? "ON NOTICE. THE NETWORK SENT A MAN. HIS NAME IS ALSO GERALD." : 'MOVED TO 3 A.M. OPPOSITE THE BUTTON.';
  return { who: 'narr', text: `THE OVERNIGHTS: ${s.toFixed(1)} SHARE${best > s ? ` (BEST ${best.toFixed(1)})` : ''}. ${verdict}` };
}
