// OOPS IN ADVANCE: the town's paperwork. Lore props in the back of every act, the people the show never puts up front,
// Gary's one sentence, and Linda, who lives in whatever water you're in. Works with extras.js.
'use strict';
Object.assign(COL, { triston: '#6a9a3a', kyron: '#6a6a7a', keith: '#b84a3a', scapula: '#a8a8d0', linda: '#4a9a8a' });
Object.assign(NAME, { triston: 'TRISTON', kyron: 'KYRON STRAINS', keith: 'BIG KEITH', scapula: 'SCAPULA', linda: 'LINDA' });
Object.assign(XLEGS, { triston: ['#4a4a56', '#ececec'], kyron: ['#2a2a34', '#1a1a20'], keith: ['#3a3a4a', '#2a2a30'], scapula: ['#e8e8f0', '#ffffff'] });

// ---------- the people the show never puts up front ----------
const PEOPLE = {
  triston: { shirt: '#6a9a3a', hair: '#2a1a10', style: 'buzz' },
  kyron: { shirt: '#4a4a58', hair: '#8a6a4a', style: 'cap', cap: '#2a2a30' },
  keith: { shirt: '#b84a3a', hair: '#3a2a20', style: 'beard', wide: 1.3 },
  scapula: { shirt: '#d8d8e8', hair: '#e8c878', style: 'swoop' },
};
function drawPersonTop(who) { // local coords, the same box a half-size portrait fills
  const P = PEOPLE[who], w = P.wide || 1;
  paper(RR(-8.5 * w, -18, 17 * w, 9, 4.5), P.shirt);
  paper(EL(0, -23.5, 5.2 * Math.min(w, 1.1), 5.7), SKIN, { sh: 0 });
  if (P.style === 'buzz') paper(() => { cx.beginPath(); cx.ellipse(0, -26.4, 5.3, 3, 0, Math.PI, 0); cx.closePath(); }, P.hair, { sh: 0, line: 0.5 });
  if (P.style === 'cap') { paper(() => { cx.beginPath(); cx.ellipse(0, -27, 5.6, 3.4, 0, Math.PI, 0); cx.closePath(); }, P.cap, { sh: 0, line: 0.5 }); paper(RR(0, -27.6, 8, 1.7, 0.8), P.cap, { sh: 0, line: 0.4 }); }
  if (P.style === 'beard') { paper(() => { cx.beginPath(); cx.ellipse(0, -26.6, 5.4, 2.8, 0, Math.PI, 0); cx.closePath(); }, P.hair, { sh: 0, line: 0.5 }); paper(() => { cx.beginPath(); cx.ellipse(0, -20.6, 5, 3.6, 0, 0, Math.PI); cx.closePath(); }, P.hair, { sh: 0, line: 0.5 }); }
  if (P.style === 'swoop') paper(() => { cx.beginPath(); cx.moveTo(-5.6, -24.6); cx.quadraticCurveTo(-1, -33.5, 7.4, -27.6); cx.quadraticCurveTo(2, -28.6, -5.6, -24.6); }, P.hair, { sh: 0, line: 0.5 });
  cx.fillStyle = INK; cx.fillRect(-2.4, -24.4, 1.1, 1.3); cx.fillRect(1.8, -24.4, 1.1, 1.3);
  if (who === 'triston') { cx.fillRect(-2.9, -25, 2, 0.6); cx.fillRect(1.4, -25, 2, 0.6); cx.fillStyle = '#e87070'; cx.beginPath(); cx.arc(0.6, -22.4, 0.9, 0, 7); cx.fill(); } // allergies
  else if (who !== 'keith') { cx.fillStyle = INK; cx.fillRect(-0.8, -20.8, 2.4, 0.7); }
  if (who === 'scapula') { cx.strokeStyle = 'rgba(42,29,40,.5)'; cx.lineWidth = 0.5; cx.beginPath(); cx.moveTo(-4.6, -22); cx.lineTo(-1, -18.6); cx.lineTo(2.6, -18.6); cx.lineTo(5, -22); cx.stroke(); } // the jaw, worked on
}

// ---------- Gary says something (one sentence an episode, like on the show) ----------
const GARY_SAYS = [
  'I know what the J stands for.',
  'Vern gave me five stars once. In private.',
  'Brick\'s wife is real. I have met her. She is lovely.',
  'The Dome was supposed to come down in March.',
  'I fixed the valves. Kael counted it. That\'s fine.',
  'Diane is nice. Nobody asks.',
  'I read the patch notes. All of them. Nobody else has.',
];

// ---------- lore on the walls ----------
// k: what it is. Some read the act live: Brick's odds, Channel Six, the spawn report.
const PROPS = {
  farm: ['chalk', 'garden', 'house', 'zj', 'lines', 'htn'],
  gas: ['receipts', 'lines', 'yukon', 'air', 'htn'],
  sewer: ['van', 'wife', 'lines', 'gutter', 'htn'],
  hall: ['ballot', 'clerk', 'tribunal', 'mort', 'lines', 'htn'],
  dome: ['c6', 'plaque', 'lines', 'kyronmic', 'htn'],
  pipes: ['valves', 'gauge', 'c6', 'lines', 'htn'],
  data: ['button', 'patch', 'spawnrep', 'training', 'c6', 'htn'],
};
const CHALK = ['A SLOW DAY IS STILL A GOOD DAY', 'GO WATER YOURSELF', 'PER MY LAST EMAIL: NO HATS', 'ZUCCHINI 2 FOR 1 (NOT YOU)', 'INCIDENT REPORTS: ASK INSIDE'];
const RECEIPTS = [['GUM', 'TWO STARS'], ['SLUSHIE MACHINE', 'WOULD NOT RECOMMEND'], ['THE AIR', 'FREE. ONE STAR'], ['PUMP FOUR', 'DOING A THING'], ['HOT DOG ROLLER', 'IT ROLLS. TWO']];
const PATCHN = ['FIXED: EVERYTHING', 'KNOWN ISSUE: EVERYTHING', 'WORKS ON MY MACHINE', 'SHIPPED IT', 'REMOVED: BUGS (SOME)', 'ADDED: NEW BUGS'];
function propSign(x, y, w, h, bg, lines, o = {}) { // a sign on two legs, or flat on a wall
  if (!o.wall) for (const lx of [x - w / 2 + 3, x + w / 2 - 5]) paper(RR(lx, y - h * 0.4, 2, h * 0.4, 1), o.leg || '#8a6a4a', { sh: 0.5 });
  const top = y - h - (o.wall ? 6 : h * 0.35);
  paper(RR(x - w / 2, top, w, h, 2), bg, { sh: 1.2 });
  lines.forEach((l, i) => text(l[0], x, top + 7.5 + i * (l[2] || 7), { size: l[2] ? l[2] - 1 : 6, f: l[3] || FT, al: 'center', c: l[1] }));
  return top;
}
function drawProp(q) {
  const x = q.x, y = q.y, t = T + q.t, ad = X.deaths, P = G.p;
  switch (q.k) {
    case 'htn': { // a HOLD THAT NOTE! flyer, stapled up all over town. Nobody knows who put them up.
      const lines = [['HOLD THAT', '#ffd23a', 8], ['NOTE!', '#ffd23a', 9], [['NOW CASTING', 'MUST HOLD A NOTE', 'ASK THE FEED', 'EVERYBODY', 'LIVE. ALWAYS.'][q.v % 5], '#fff', 6, FB]];
      const top = propSign(x, y, 40, 30, '#2a1d38', lines);
      const p = 1 + Math.sin(t * 0.08) * 0.12; cx.save(); cx.translate(x + 15, top + 4); cx.scale(p, p); text('♪', 0, 0, { size: 9, f: FT, al: 'center', c: '#ff7ad8' }); cx.restore();
      break;
    }
    case 'chalk': { // June's chalkboard
      paper(PL([x - 21, y, x - 18, y - 40, x + 18, y - 40, x + 21, y]), '#8a6a4a', { sh: 1, line: 0.6 });
      paper(RR(x - 17, y - 38, 34, 26, 1), '#2a3a30', { sh: 0, line: 0.5 });
      const ls = wrap(CHALK[q.v % CHALK.length], 31, 5, FT); ls.slice(0, 4).forEach((l, i) => text(l, x, y - 31 + i * 5.8, { size: 5, f: FT, al: 'center', c: '#f4f0e0' }));
      break;
    }
    case 'garden': { // Mort grows time
      for (let i = 0; i < 5; i++) {
        const fx = x - 16 + i * 8, fh = 10 + hsh(i + q.v) * 8, sw = Math.sin(t * 0.03 + i) * 0.8;
        cx.strokeStyle = '#5a8a3a'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(fx, y); cx.quadraticCurveTo(fx + sw, y - fh / 2, fx + sw, y - fh); cx.stroke();
        paper(CI(fx + sw, y - fh - 3, 3.2), '#fff6e0', { sh: 0.5, line: 0.6 });
        cx.strokeStyle = INK; cx.lineWidth = 0.6; cx.beginPath(); cx.moveTo(fx + sw, y - fh - 3); cx.lineTo(fx + sw + Math.cos(t * 0.05 * (1 + i * 0.3)) * 2.4, y - fh - 3 + Math.sin(t * 0.05 * (1 + i * 0.3)) * 2.4);
        cx.moveTo(fx + sw, y - fh - 3); cx.lineTo(fx + sw + Math.cos(t * 0.004 + i) * 1.6, y - fh - 3 + Math.sin(t * 0.004 + i) * 1.6); cx.stroke();
      }
      propSign(x + 26, y, 34, 14, '#fff6e0', [['MORT\'S GARDEN', COL.mort, 6], ['DO NOT PICK', '#c83838', 5], ['THE MINUTES', '#c83838', 5]]);
      break;
    }
    case 'house': { // Beef's house; Beef is out
      paper(RR(x - 13, y - 16, 26, 16, 1), '#c83838', { sh: 1.2 }); paper(PL([x - 16, y - 15, x, y - 27, x + 16, y - 15]), '#8a3030', { sh: 1 });
      paper(() => { cx.beginPath(); cx.arc(x, y - 6, 6, Math.PI, 0); cx.lineTo(x + 6, y); cx.lineTo(x - 6, y); cx.closePath(); }, '#2a1d28', { sh: 0, line: 0.4 });
      text('BEEF', x, y - 18, { size: 5.5, f: FT, al: 'center', c: '#fff6e0' });
      paper(EL(x + 20, y - 1.5, 5, 2), '#a8a8b0', { sh: 0.5, line: 0.5 }); text('PATE', x + 20, y - 5, { size: 4, f: FT, al: 'center', c: '#8a3030' });
      propSign(x - 26, y, 24, 9, '#fff6e0', [['(OUT)', '#8a6a4a', 6]]);
      break;
    }
    case 'zj': { // carved into the fence. They're engaged.
      paper(RR(x - 14, y - 22, 28, 22, 1), '#c8a070', { sh: 1 }); cx.strokeStyle = 'rgba(90,60,30,.5)'; cx.lineWidth = 0.5; for (let i = 1; i < 4; i++) { cx.beginPath(); cx.moveTo(x - 14 + i * 7, y - 22); cx.lineTo(x - 14 + i * 7, y); cx.stroke(); }
      text('Z + J', x, y - 10, { size: 7, f: FT, al: 'center', c: '#7a4a2a' }); paper(() => { cx.beginPath(); cx.moveTo(x, y - 3); cx.bezierCurveTo(x - 6, y - 6, x - 3, y - 10, x, y - 7); cx.bezierCurveTo(x + 3, y - 10, x + 6, y - 6, x, y - 3); }, '#e86a5a', { sh: 0, line: 0.4 });
      break;
    }
    case 'lines': { // Brick's book, live
      const dead = ad > 0, js = G.J;
      const top = propSign(x, y, 62, 36, '#20a0a8', [], {}), L0 = x - 28, R0 = x + 28, row = (a, b, c, i) => { text(a, L0, top + 16 + i * 6.6, { size: 4.6, f: FT, c: '#d8f4f4' }); text(b, R0, top + 16 + i * 6.6, { size: 4.6, f: FT, al: 'right', c }); };
      text("BRICK'S LINES", x, top + 8, { size: 7, f: FT, al: 'center', c: '#fff' });
      row('ZEKE DIES THIS ACT', dead ? 'PAID x' + ad : '+250', dead ? '#ffd23a' : '#fff', 0);
      row('ALL THREE Js', js >= 3 ? 'PAID' : (js ? '-' : '+') + (400 - js * 150), js >= 3 ? '#ffd23a' : '#fff', 1);
      row('GARY SPEAKS', G.garySaid && G.garySaid[G.ep] ? 'PAID' : '+9000', G.garySaid && G.garySaid[G.ep] ? '#ffd23a' : '#fff', 2);
      if (G.bet && G.bet.act === G.act && G.bet.ep === G.ep) text(ad ? 'YOUR BET: LOST' : 'YOUR BET: 15 → 45', x, top + 41, { size: 4.6, f: FT, al: 'center', c: ad ? '#ff9a8a' : '#ffd23a', out: 1.2 });
      break;
    }
    case 'receipts': { // Vern's night shift reviews, pinned up
      const top = propSign(x, y, 50, 30, '#e8e0d0', [["VERN'S RECEIPT REVIEWS", '#8898a8', 5]], {});
      for (let i = 0; i < 2; i++) { const r = RECEIPTS[(q.v + i) % RECEIPTS.length], rx = x - 12 + i * 24; cx.save(); cx.translate(rx, top + 18); cx.rotate((i ? 0.06 : -0.05)); paper(RR(-10, -9, 20, 18, 0.5), '#fff', { sh: 0.5, line: 0.4 }); text(r[0], 0, -3, { size: 3.6, f: FT, al: 'center', c: INK }); wrap(r[1], 18, 3.4, FT).forEach((l, j) => text(l, 0, 2 + j * 4, { size: 3.4, f: FT, al: 'center', c: '#c83838' })); cx.restore(); }
      break;
    }
    case 'yukon': { // parked. Trish is in it. Do not touch it.
      const near = P && Math.abs(P.x - x) < 70;
      cx.save(); if (near && (T >> 3) % 2) cx.translate(0, -0.6); drawVehicle(x - 30, y - 18, 60, 'yukon'); cx.restore();
      paper(RR(x - 26, y - 9, 22, 5, 1), '#fff6e0', { sh: 0, line: 0.4 }); text("DON'T MAKE ME TURN THIS AROUND", x - 15, y - 5.6, { size: 2.4, f: FT, al: 'center', c: '#c83838' });
      if (near && !q.honk) { q.honk = 1; sfx.honk(); exSay({ x: x + 6, y: y - 12, h: 10, d: { who: 'trish' } }, pick(['GET AWAY FROM THE YUKON.', 'DIANE IS ON SPEAKER. SAY HI TO DIANE.', 'Saphhy is SLEEPING. DO NOT.'])); }
      break;
    }
    case 'air': propSign(x, y, 30, 18, '#3a64a8', [['AIR', '#fff', 8], ['IS FREE', '#ffd23a', 6], ['- VERN', '#d8e0f0', 5]]); break;
    case 'van': { // the Drain Daddies van
      paper(RR(x - 30, y - 24, 60, 20, 4), '#20a0a8', { sh: 1.5 }); paper(RR(x + 14, y - 21, 13, 8, 2), '#8fd0e6', { sh: 0, line: 0.6 });
      text('DRAIN DADDIES', x - 6, y - 15, { size: 6, f: FT, al: 'center', c: '#fff' }); text('SEE ONE. SEND ONE.', x - 6, y - 9, { size: 3.8, f: FT, al: 'center', c: '#d8f4f4' });
      for (const wx of [x - 18, x + 18]) { paper(CI(wx, y - 3, 4.5), '#2a2a30', { sh: 1, line: 0.8 }); paper(CI(wx, y - 3, 1.6), '#a8a8b0', { sh: 0, line: 0 }); }
      paper(RR(x - 34, y - 28, 10, 4, 1), '#8a8a96', { sh: 0.5, line: 0.4 }); // the ladder rack, Gary's
      break;
    }
    case 'wife': { // a sticky note on the wall
      paper(RR(x - 2, y - 46, 4, 46, 1), '#5a6a5a', { sh: 1 });
      cx.save(); cx.translate(x + 4, y - 30); cx.rotate(0.08 + Math.sin(t * 0.04) * 0.02); paper(RR(-9, -8, 18, 16, 0.5), '#ffe890', { sh: 0.6, line: 0.4 });
      text('BRICK.', 0, -2.5, { size: 4, f: FT, al: 'center', c: INK }); text('NO.', 0, 2.5, { size: 5, f: FT, al: 'center', c: '#c83838' }); text('- YOUR WIFE', 0, 6.4, { size: 2.8, f: FT, al: 'center', c: '#6a5a4a' }); cx.restore();
      break;
    }
    case 'gutter': propSign(x, y, 40, 22, '#3a4a3a', [['THE GUTTER', '#c8e8a0', 7], ['YOU ARE IN IT', '#fff6e0', 5], ['- DRAIN DADDIES', '#8ab0a0', 4]]); break;
    case 'gauge': { // a pressure gauge, reading what it reads
      paper(RR(x - 2, y - 26, 4, 26, 1), '#a8742c', { sh: 1 }); paper(CI(x, y - 34, 10), '#f4f0e6', { sh: 1.2 }); paper(CI(x, y - 34, 8), '#fffdf6', { sh: 0, line: 0.5 });
      cx.fillStyle = 'rgba(216,58,58,.5)'; cx.beginPath(); cx.moveTo(x, y - 34); cx.arc(x, y - 34, 8, -0.6, 0.2); cx.fill();
      const a = -2.4 + 1.9 + Math.sin(t * 0.05) * 0.5 + (hsh(Math.floor(t / 40)) - 0.5) * 0.4; cx.strokeStyle = INK; cx.lineWidth = 0.9; cx.beginPath(); cx.moveTo(x, y - 34); cx.lineTo(x + Math.cos(a) * 6.5, y - 34 + Math.sin(a) * 6.5); cx.stroke();
      text('PRESSURE', x, y - 38.5, { size: 2.8, f: FT, al: 'center', c: '#888' }); text('VIBES', x, y - 28.5, { size: 3.2, f: FT, al: 'center', c: '#c83838' });
      break;
    }
    case 'ballot': { // the weekly election. Every week.
      paper(RR(x - 10, y - 18, 20, 18, 1.5), '#3a64a8', { sh: 1.2 }); paper(RR(x - 6, y - 18.6, 12, 1.6, 0.5), INK, { sh: 0, line: 0 });
      text('VOTE', x, y - 9, { size: 6, f: FT, al: 'center', c: '#fff' }); text('ELECTION #' + (412 + G.ep * 3 + G.act), x, y - 3, { size: 3.6, f: FT, al: 'center', c: '#d8e0f0' });
      if (t % 140 < 40) { const k = t % 140; cx.save(); cx.translate(x, y - 22 - (40 - k) * 0.3); cx.globalAlpha = Math.min(1, k / 10); paper(RR(-3, -2, 6, 4, 0.5), '#fff', { sh: 0, line: 0.4 }); cx.restore(); cx.globalAlpha = 1; }
      break;
    }
    case 'clerk': { // Kael's window
      paper(RR(x - 18, y - 40, 36, 40, 1), '#d8d0c0', { sh: 1.2 }); paper(RR(x - 13, y - 34, 26, 16, 1), '#3a4a5a', { sh: 0, line: 0.6 });
      text("THE CLERK'S", x, y - 12, { size: 4.6, f: FT, al: 'center', c: '#5a4a6a' }); text('OFFICE', x, y - 7, { size: 4.6, f: FT, al: 'center', c: '#5a4a6a' });
      paper(RR(x - 11, y - 27, 22, 8, 1), '#fff6e0', { sh: 0, line: 0.4 }); text("I'M EARLY.", x, y - 24.4, { size: 3.4, f: FT, al: 'center', c: INK }); text("YOU'RE HIGH.", x, y - 20.6, { size: 3.4, f: FT, al: 'center', c: '#c83838' });
      break;
    }
    case 'tribunal': propSign(x, y, 46, 26, '#fff6e0', [['H.O.A. TRIBUNAL', '#c83838', 6], ['IN SESSION', INK, 5], ['TODAY. ALWAYS.', INK, 5], ['RE: YOUR FENCE', '#8a78d8', 5]]); break;
    case 'mort': propSign(x, y, 42, 24, '#6a58a8', [['MORT', '#fff', 8], ['STILL ALIVE.', '#fff6e0', 5], ['HOW TEDIOUS.', '#fff6e0', 5]]); break;
    case 'c6': { // Channel Six, on a screen in the back, covering you
      paper(RR(x - 2, y - 30, 4, 30, 1), '#4a4a5a', { sh: 1 });
      paper(RR(x - 24, y - 56, 48, 28, 2), '#1a1a24', { sh: 1.5 });
      cx.fillStyle = '#3a6aa8'; cx.fillRect(x - 21, y - 53, 42, 18); text('CHANNEL', x - 9, y - 46, { size: 4.2, f: FT, al: 'center', c: '#fff' }); text('6', x + 10, y - 41, { size: 12, f: FT, al: 'center', c: '#ffd23a', out: 1 });
      if ((T >> 5) % 2) { cx.fillStyle = '#ff2a2a'; cx.beginPath(); cx.arc(x - 17, y - 49.5, 1.3, 0, 7); cx.fill(); }
      cx.fillStyle = '#c83838'; cx.fillRect(x - 21, y - 35, 42, 5);
      const crawl = ad ? `LOCAL MAN FALLS AGAIN (x${ad})  ·  MAYOR: "TEMPORARILY"  ·  ` : `LOCAL MAN STILL UPRIGHT  ·  NEXT: THE WEATHER, WHICH IS THE DOME  ·  `;
      cx.save(); cx.beginPath(); cx.rect(x - 21, y - 35, 42, 5); cx.clip(); cx.font = `3.6px ${FT}`; const cw = cx.measureText(crawl).width; const off = (t * 0.25) % cw; text(crawl + crawl, x - 21 - off, y - 31.4, { size: 3.6, f: FT, c: '#fff' }); cx.restore();
      break;
    }
    case 'plaque': propSign(x, y, 44, 22, '#c8a868', [['THIS DOME IS', '#3a2a20', 5], ['TEMPORARY', '#c83838', 7], ['- MAYOR GLENN, YEAR ONE', '#3a2a20', 4]], { leg: '#8a7a5a' }); break;
    case 'kyronmic': { // Stale & Unfit, recording
      paper(RR(x - 1, y - 22, 2, 22, 1), '#4a4a5a', { sh: 0.6 }); paper(EL(x, y - 25, 3.5, 5), '#2a2a30', { sh: 0.6, line: 0.5 });
      propSign(x + 22, y, 34, 16, '#2a2a30', [['STALE & UNFIT', '#ff6a5a', 6], ['ON AIR', (T >> 4) % 2 ? '#ff2a2a' : '#5a2a2a', 5]]);
      break;
    }
    case 'valves': { // a valve with a tag on it
      paper(RR(x - 2.5, y - 34, 5, 34, 1), '#a8742c', { sh: 1 }); cx.save(); cx.translate(x, y - 30); cx.rotate(t * 0.004); paper(CI(0, 0, 7), '#d83a3a', { sh: 1 }); paper(RR(-7, -1, 14, 2, 1), '#a82a2a', { sh: 0, line: 0.4 }); paper(RR(-1, -7, 2, 14, 1), '#a82a2a', { sh: 0, line: 0.4 }); cx.restore();
      cx.save(); cx.translate(x + 9, y - 20); cx.rotate(Math.sin(t * 0.05) * 0.15); paper(RR(-1, 0, 34, 17, 1), '#fff6e0', { sh: 0.5, line: 0.4 }); text('SOMEBODY HAS', 16, 5.5, { size: 4.6, f: FT, al: 'center', c: INK }); text('TO FIX THE VALVES', 16, 10.5, { size: 4.2, f: FT, al: 'center', c: INK }); text('- K. (#' + (413 + q.v) + ')', 16, 15, { size: 3.6, f: FT, al: 'center', c: '#6a5a8a' }); cx.restore();
      break;
    }
    case 'button': { // the big red button, behind glass, with notes
      paper(RR(x - 12, y - 20, 24, 20, 2), '#3a3a4a', { sh: 1.2 }); paper(CI(x, y - 13, 6), (T >> 4) % 2 ? '#ff2a2a' : '#c81a1a', { sh: 1 });
      cx.strokeStyle = 'rgba(200,230,255,.6)'; cx.lineWidth = 0.8; cx.beginPath(); cx.arc(x, y - 13, 8, Math.PI, 0); cx.stroke();
      propSign(x + 28, y, 30, 22, '#fff6e0', [['DO NOT PRESS', '#c83838', 6], ['THE BIG RED', INK, 5], ['BUTTON.', INK, 5], ['- EVERYONE', '#6a5a8a', 4]]);
      break;
    }
    case 'patch': { // Zeke's patch notes, taped to a rack
      paper(RR(x - 16, y - 46, 32, 40, 0.5), '#fff', { sh: 1 }); paper(RR(x - 5, y - 48, 10, 4, 0.5), 'rgba(255,240,180,.8)', { sh: 0, line: 0 });
      text('PATCH NOTES', x, y - 39, { size: 5, f: FT, al: 'center', c: COL.zeke });
      for (let i = 0; i < 4; i++) text('- ' + PATCHN[(q.v + i) % PATCHN.length], x - 14, y - 32 + i * 6, { size: 3.4, f: FT, c: INK });
      text('v0.' + (40 + G.ep) + '.' + (G.act + X.deaths), x + 14, y - 8.5, { size: 3, f: FT, al: 'right', c: '#888' });
      break;
    }
    case 'spawnrep': { // Lil Cache's spawn report, live
      const left = G.ents.filter(e => e.t === 'spawn' && !e.dead).length, gone = Math.max(0, X.spawn0 - left);
      const top = propSign(x, y, 40, 26, '#10182a', [['SPAWN REPORT', '#58d8b0', 6]], {});
      text('OUT: ' + left, x - 16, top + 14, { size: 4.4, f: FT, c: '#fff' }); text('BONKED: ' + gone, x - 16, top + 20, { size: 4.4, f: FT, c: '#ffd23a' }); text('BZZT', x + 16, top + 24, { size: 3.4, f: FT, al: 'right', c: '#58d8b0' });
      break;
    }
    case 'training': propSign(x, y, 46, 22, '#58d8b0', [['IT IS NOT STEALING.', '#10182a', 5], ['IT IS TRAINING.', '#10182a', 6], ['- LIL CACHE', '#2a4a4a', 4]]); break;
  }
}

// ---------- Linda, in whatever water you're in. Divorced. Thriving. ----------
const LINDA = ['Divorced. Thriving.', "Don't mind me. I'm healing.", 'This is MY lake. Fine, it is a pool. MY pool.', 'Tell the Mayor I said hi. Actually, don\'t.'];
function upLinda() {
  const p = G.p; if (!p || p.dead) return;
  const inW = tileAt(Math.floor(p.x / TS), Math.floor((p.y - 6) / TS)) === 'W';
  X.wet = inW ? (X.wet || 0) + 1 : 0;
  if (X.linda) { const l = X.linda; l.t++; if (l.t === 50) exSay(l, pick(LINDA), 200); if (l.t > 300) X.linda = null; return; }
  if (X.wet === 50 && !X.lindaSeen) {
    for (const dx of [40, -40, 70, -70, 0]) {
      const tx = Math.floor((p.x + dx) / TS); let ty = 0; while (ty < G.L.h && tileAt(tx, ty) !== 'W') ty++;
      if (ty < G.L.h) { X.linda = { x: tx * TS + 8, y: ty * TS, s: ty * TS, t: 0, h: 14, d: { who: 'linda' } }; X.lindaSeen = 1; tone(110, 0.4, { vol: 0.05 }); break; }
    }
  }
}
function drawLinda() {
  const l = X.linda; if (!l) return;
  const up = Math.min(1, l.t / 40, (300 - l.t) / 40), x = l.x, y = l.s + 14 - up * 18;
  paper(EL(x - 14, l.s + 6 - up * 4, 8, 5 * up + 1), COL.linda, { sh: 0.8 }); // a hump, further back
  paper(() => { cx.beginPath(); cx.moveTo(x - 5, l.s + 10); cx.quadraticCurveTo(x - 6, y, x, y - 4); cx.quadraticCurveTo(x + 6, y, x + 5, l.s + 10); cx.closePath(); }, COL.linda, { sh: 1 });
  paper(EL(x + 1, y - 6, 7, 5), COL.linda, { sh: 1 });
  for (const ex of [-2, 4]) { paper(CI(x + ex, y - 7, 1.8), '#fff', { sh: 0, line: 0.4 }); cx.fillStyle = INK; cx.fillRect(x + ex - 0.4, y - 7.5, 1, 1.2); cx.strokeStyle = INK; cx.lineWidth = 0.5; cx.beginPath(); cx.moveTo(x + ex - 1.6, y - 9); cx.lineTo(x + ex - 2.4, y - 10.2); cx.moveTo(x + ex + 1.4, y - 9); cx.lineTo(x + ex + 2, y - 10.4); cx.stroke(); }
  paper(RR(x - 5, y - 12, 12, 2.2, 1), '#2a2a30', { sh: 0, line: 0.3 }); // sunglasses, pushed up
  cx.fillStyle = '#c84a6a'; cx.fillRect(x - 0.5, y - 3.4, 4, 0.9);
}

// ---------- full portraits for the people who only had a note ----------
// Same frame as bust() in art.js: shoulders from y -4, a head centred at y -15. They match their sprites.
function bust3(who, x, y, s) {
  const BUSTS = { triston: 1, kyron: 1, keith: 1, scapula: 1, volt: 1, linda: 1 };
  if (!BUSTS[who]) return false;
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  const eye = (ex, yy) => { cx.fillStyle = INK; cx.beginPath(); cx.arc(ex, yy, 1.3, 0, 7); cx.fill(); };
  const P = PEOPLE[who];
  if (P) {
    const w = P.wide || 1;
    paper(RR(-17 * w, -4, 34 * w, 18, 9), P.shirt);
    paper(EL(0, -15, 10.5 * Math.min(w, 1.12), 11.5), SKIN);
    if (P.style === 'buzz') paper(() => { cx.beginPath(); cx.ellipse(0, -20, 11, 7, 0, Math.PI, 0); cx.closePath(); }, P.hair, { sh: 0 });
    if (P.style === 'cap') {
      paper(RR(-11.5, -16, 3, 7, 1.5), P.hair, { sh: 0, line: 0.6 }); paper(RR(8.5, -16, 3, 7, 1.5), P.hair, { sh: 0, line: 0.6 });
      paper(() => { cx.beginPath(); cx.ellipse(0, -20.5, 11.5, 7.5, 0, Math.PI, 0); cx.closePath(); }, P.cap, { sh: 0.8 });
      paper(RR(0, -22, 17, 3.4, 1.6), P.cap, { sh: 0.6 });
    }
    if (P.style === 'beard') {
      paper(() => { cx.beginPath(); cx.ellipse(0, -20.5, 11.5, 6.5, 0, Math.PI, 0); cx.closePath(); }, P.hair, { sh: 0 });
      paper(() => { cx.beginPath(); cx.moveTo(-11.5, -14); cx.quadraticCurveTo(-11, 0, 0, 1); cx.quadraticCurveTo(11, 0, 11.5, -14); cx.quadraticCurveTo(6, -6, 0, -7); cx.quadraticCurveTo(-6, -6, -11.5, -14); cx.closePath(); }, P.hair, { sh: 0.6 });
    }
    if (P.style === 'swoop') paper(() => { cx.beginPath(); cx.moveTo(-11, -15); cx.quadraticCurveTo(-3, -34, 15, -22); cx.quadraticCurveTo(4, -24, -11, -15); cx.closePath(); }, P.hair, { sh: 0.8 });
    eye(-4.5, -14); eye(4.5, -14);
    cx.fillStyle = INK;
    if (who === 'triston') { // allergies, always
      cx.fillRect(-7, -18.4, 5, 1); cx.fillRect(2, -18.4, 5, 1);
      paper(CI(1, -10.5, 2), '#e87070', { sh: 0, line: 0.6 }); cx.fillStyle = INK; cx.fillRect(-2.5, -6.5, 5, 1);
      paper(RR(-14, 2, 9, 7, 1.5), '#fff', { sh: 0, line: 0.6 }); // a tissue in the pocket
    } else if (who === 'kyron') { cx.fillRect(-3, -7, 6, 1); cx.fillRect(-7, -17.6, 5, 1); cx.fillRect(2, -17.6, 5, 1); }
    else if (who === 'keith') { cx.fillRect(-7, -18, 5, 1.4); cx.fillRect(2, -18, 5, 1.4); paper(RR(-3, -6, 6, 1.8, 0.9), '#8a3a2a', { sh: 0, line: 0.4 }); }
    else if (who === 'scapula') { // the jaw, worked on
      cx.fillRect(-2.5, -7, 5, 1);
      cx.strokeStyle = 'rgba(42,29,40,.55)'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(-9, -9); cx.lineTo(-3, -3.6); cx.lineTo(3, -3.6); cx.lineTo(9, -9); cx.stroke();
      paper(PL([-4, -4, 0, 4, 4, -4]), '#f6f6ff', { sh: 0, line: 0.6 });
    }
  } else if (who === 'volt') { // hood up, headphones on, always. Eleven viewers.
    paper(RR(-17, -4, 34, 18, 9), COL.volt); paper(RR(-1, -3, 2, 10, 1), '#fff', { sh: 0, line: 0 });
    paper(() => { cx.beginPath(); cx.arc(0, -2, 12, Math.PI * 1.05, Math.PI * 1.95); cx.closePath(); }, '#c85010', { sh: 0.6 }); // the hood, down
    paper(EL(1, -14, 9.5, 10.5), '#c89068', { sh: 0 });
    paper(PL([-10, -15, -12, -26, -6, -21, -4, -31, 0, -22, 4, -32, 6, -22, 11, -28, 10, -15, 4, -21, -4, -21]), '#28e0e0', { sh: 0.8 }); // the spikes
    cx.strokeStyle = '#c8c8d0'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(-8, -3); cx.quadraticCurveTo(0, 8, 8, -3); cx.stroke(); paper(CI(0, 3.5, 2), '#e0e0e8', { sh: 0, line: 0.6 }); // the chain
    eye(-2.5, -15); eye(5, -15); cx.fillStyle = INK; cx.fillRect(-1, -8, 6, 1);
    cx.fillStyle = '#ff3a3a'; if ((T >> 4) % 2) { cx.beginPath(); cx.arc(-11, -22, 1.6, 0, 7); cx.fill(); } // live
  } else if (who === 'linda') { // the lake, or the pool: hers
    paper(RR(-20, 4, 40, 12, 3), '#3a7ab8', { sh: 0 });
    paper(() => { cx.beginPath(); cx.moveTo(-7, 6); cx.quadraticCurveTo(-8, -8, -2, -14); cx.lineTo(8, -14); cx.quadraticCurveTo(6, -4, 7, 6); cx.closePath(); }, COL.linda, { sh: 1 });
    paper(EL(2, -18, 13, 9), COL.linda, { sh: 1 });
    for (const ex of [-3, 7]) {
      paper(CI(ex, -20, 3.6), '#fff', { sh: 0, line: 0.7 }); cx.fillStyle = INK; cx.fillRect(ex - 0.5, -21, 1.6, 2.2);
      cx.strokeStyle = INK; cx.lineWidth = 0.8; for (const k of [-1, 0, 1]) { cx.beginPath(); cx.moveTo(ex + k * 2, -23.4); cx.lineTo(ex + k * 2.8, -25.8); cx.stroke(); }
    }
    cx.strokeStyle = INK; cx.lineWidth = 0.9; cx.beginPath(); cx.arc(4, -15, 3, 0.3, Math.PI - 0.3); cx.stroke();
    cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 1; for (const wx of [-14, 12]) { cx.beginPath(); cx.arc(wx, 8, 4, Math.PI, 0); cx.stroke(); }
  }
  cx.restore();
  return true;
}
